"use server";

import { getPassHolder, postMessageWithPass, postMessageWithToyId } from "@/lib/data/messages";
import { clearMessagePass, readMessagePass } from "@/lib/security/message-pass";
import { canAttempt, takeAttempt } from "@/lib/security/rate-limit";
import { TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS, visitorKey } from "@/lib/security/visitor";
import { parseFirstName, parseTown } from "@/lib/validation/family";
import { checkMessage, MESSAGE_MAX } from "@/lib/validation/message";
import { isToyCode } from "@/lib/validation/toy";
import { parseToyId } from "@/lib/validation/toy-id";

export type MessageField = "toyId" | "firstName" | "town" | "body" | "consent";

type Values = { toyId: string; firstName: string; town: string; body: string };

export type MessageState =
  | {
      status: "editing";
      needsToyId: boolean; // no valid pass from the log step
      values: Values; // kept so nothing is retyped
      errors: Partial<Record<MessageField, string>>;
      formError?: string;
    }
  | { status: "posted"; firstName: string; town: string | null; body: string };

// Without a pass: one message per toy per visitor every 12 hours.
const MESSAGES_PER_TOY = 1;
const MESSAGE_WINDOW_MS = 12 * 60 * 60 * 1000;

const BODY_ERRORS = {
  empty: "Write a message for the next family.",
  long: `Keep it to ${MESSAGE_MAX} characters.`,
  contact: "Leave out links, emails and phone numbers, so every family stays safe.",
} as const;

const SERVER_ERROR = "Something went wrong on our side. Try again in a minute.";

const text = (formData: FormData, name: string, max: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
};

/** Posts the family's message for staff review. */
export async function postMessageAction(code: string, _prev: MessageState, formData: FormData): Promise<MessageState> {
  const values: Values = {
    toyId: text(formData, "toyId", 32),
    firstName: text(formData, "firstName", 60),
    town: text(formData, "town", 80),
    body: text(formData, "body", MESSAGE_MAX * 4),
  };
  const editing = (
    needsToyId: boolean,
    errors: Partial<Record<MessageField, string>>,
    formError?: string,
  ): MessageState => ({ status: "editing", needsToyId, values, errors, formError });

  if (!isToyCode(code)) return editing(true, {}, "This toy link isn't right. Scan the QR code on the lid again.");

  const message = checkMessage(values.body);
  const errors: Partial<Record<MessageField, string>> = {};
  if (!message.ok) errors.body = BODY_ERRORS[message.reason];
  if (formData.get("consent") !== "yes") errors.consent = "Tick the box so we can share your message.";

  // With a pass from the log step: no Toy ID or name needed.
  const pass = await readMessagePass();
  if (pass) {
    if (!message.ok || errors.consent) return editing(false, errors);
    try {
      const holder = await getPassHolder(code, pass.logId, pass.tokenHash);
      if (holder && (await postMessageWithPass(code, pass.logId, pass.tokenHash, message.body))) {
        await clearMessagePass(code);
        return { status: "posted", ...holder, body: message.body };
      }
    } catch (error) {
      console.error("post message with pass failed", { code, error: error instanceof Error ? error.message : "unknown" });
      return editing(false, {}, SERVER_ERROR);
    }
    // Expired or already used: fall back to the Toy ID.
    await clearMessagePass(code);
    return editing(true, {}, "Your time to post from logging has run out. Type the Toy ID and your first name to post.");
  }

  // Without a pass: the Toy ID proves the family has the toy.
  const toyId = parseToyId(values.toyId);
  const firstName = parseFirstName(values.firstName);
  const town = parseTown(values.town);
  if (!toyId) errors.toyId = "That doesn't look like a Toy ID. It has four parts, like SP-JIG-016-001.";
  if (!firstName) errors.firstName = "Add a first name, using letters only.";
  if (town === null) errors.town = "Use letters only for the town, or leave it empty.";
  if (!toyId || !firstName || town === null || !message.ok || errors.consent) return editing(true, errors);

  const visitor = await visitorKey();
  if (!takeAttempt(`toy-id:${visitor}`, TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS)) {
    return editing(true, {}, "Too many tries. Wait 10 minutes, then try again.");
  }
  const messageKey = `toy-message:${visitor}:${code}`;
  if (!canAttempt(messageKey, MESSAGES_PER_TOY)) {
    return editing(true, {}, "A message for this toy was just posted from this phone. Our team will check it soon.");
  }

  let posted: boolean;
  try {
    posted = await postMessageWithToyId({ code, toyId, firstName, town: town || null, body: message.body });
  } catch (error) {
    console.error("post message with toy id failed", { code, error: error instanceof Error ? error.message : "unknown" });
    return editing(true, {}, SERVER_ERROR);
  }

  // Same reply for any ID that isn't this toy's.
  if (!posted) return editing(true, { toyId: "That ID doesn't match this toy. Check the sticker inside the lid." });

  takeAttempt(messageKey, MESSAGES_PER_TOY, MESSAGE_WINDOW_MS);
  return { status: "posted", firstName, town: town || null, body: message.body };
}
