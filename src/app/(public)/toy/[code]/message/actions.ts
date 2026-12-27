"use server";

import {
  getPassHolder,
  postMessageWithPass,
  postMessageWithToyId,
  postVoiceWithPass,
  postVoiceWithToyId,
} from "@/lib/data/messages";
import { findToyCodeById } from "@/lib/data/toys";
import { clearMessagePass, readMessagePass } from "@/lib/security/message-pass";
import { canAttempt, takeAttempt } from "@/lib/security/rate-limit";
import { TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS, visitorKey } from "@/lib/security/visitor";
import { parseFirstName, parseTown } from "@/lib/validation/family";
import { checkMessage, MESSAGE_MAX } from "@/lib/validation/message";
import { isToyCode } from "@/lib/validation/toy";
import { parseToyId, TOY_ID_FORMAT_ERROR } from "@/lib/validation/toy-id";
import { checkVoice, VOICE_MAX_SECONDS, type VoiceNote } from "@/lib/validation/voice";

export type MessageField = "voice" | "toyId" | "firstName" | "town" | "body" | "consent";

type Values = { toyId: string; firstName: string; town: string; body: string };

export type MessageState =
  | {
      status: "editing";
      needsToyId: boolean; // no valid pass from the log step
      values: Values; // kept so nothing is retyped
      errors: Partial<Record<MessageField, string>>;
      formError?: string;
    }
  | { status: "posted"; firstName: string; town: string | null; message: PostedMessage };

/** What was posted, for the preview. The browser still has its own recording. */
export type PostedMessage =
  | { kind: "written"; text: string }
  | { kind: "voice"; seconds: number; peaks: number[] };

// Without a pass: one message per toy per visitor every 12 hours.
const MESSAGES_PER_TOY = 1;
const MESSAGE_WINDOW_MS = 12 * 60 * 60 * 1000;

const BODY_ERRORS = {
  empty: "Write a message for the next family.",
  long: `Keep it to ${MESSAGE_MAX} characters.`,
  contact: "Leave out links, emails and phone numbers, so every family stays safe.",
} as const;

const VOICE_ERRORS = {
  empty: "Record a message for the next family, or choose Written.",
  long: `Keep the recording to ${VOICE_MAX_SECONDS} seconds.`,
  unreadable: "We couldn't read that recording. Record it again, or choose Written.",
} as const;

const SERVER_ERROR = "Something went wrong on our side. Try again in a minute.";

const text = (formData: FormData, name: string, max: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
};

type Content = { kind: "written"; body: string } | { kind: "voice"; note: VoiceNote };

/** The written words or the recording, checked. */
async function readContent(
  formData: FormData,
  body: string,
): Promise<{ content: Content } | { content: null; errors: Partial<Record<MessageField, string>> }> {
  if (formData.get("kind") === "voice") {
    const voice = await checkVoice(formData);
    if (!voice.ok) return { content: null, errors: { voice: VOICE_ERRORS[voice.reason] } };
    return { content: { kind: "voice", note: voice.note } };
  }
  const message = checkMessage(body);
  if (!message.ok) return { content: null, errors: { body: BODY_ERRORS[message.reason] } };
  return { content: { kind: "written", body: message.body } };
}

function toPosted(content: Content): PostedMessage {
  return content.kind === "voice"
    ? { kind: "voice", seconds: content.note.seconds, peaks: content.note.peaks }
    : { kind: "written", text: content.body };
}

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

  const read = await readContent(formData, values.body);
  const { content } = read;
  const errors: Partial<Record<MessageField, string>> = read.content ? {} : { ...read.errors };
  if (formData.get("consent") !== "yes") errors.consent = "Tick the box so we can share your message.";

  // With a pass from the log step: no Toy ID or name needed.
  const pass = await readMessagePass();
  if (pass) {
    if (!content || errors.consent) return editing(false, errors);
    try {
      const holder = await getPassHolder(code, pass.logId, pass.tokenHash);
      const posted =
        holder !== null &&
        (content.kind === "voice"
          ? await postVoiceWithPass(code, pass.logId, pass.tokenHash, content.note)
          : await postMessageWithPass(code, pass.logId, pass.tokenHash, content.body));
      if (posted) {
        await clearMessagePass(code);
        return { status: "posted", ...holder, message: toPosted(content) };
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
  if (!toyId) errors.toyId = TOY_ID_FORMAT_ERROR;
  if (!firstName) errors.firstName = "Add a first name, using letters only.";
  if (town === null) errors.town = "Use letters only for the town, or leave it empty.";
  if (!toyId || !firstName || town === null || !content || errors.consent) return editing(true, errors);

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
    const family = { code, toyId, firstName, town: town || null };
    if (content.kind === "voice") {
      // Checked before the recording is stored, so only a family with the toy can fill the bucket.
      posted = (await findToyCodeById(toyId)) === code && (await postVoiceWithToyId({ ...family, note: content.note }));
    } else {
      posted = await postMessageWithToyId({ ...family, body: content.body });
    }
  } catch (error) {
    console.error("post message with toy id failed", { code, error: error instanceof Error ? error.message : "unknown" });
    return editing(true, {}, SERVER_ERROR);
  }

  // Same reply for any ID that isn't this toy's.
  if (!posted) return editing(true, { toyId: "That ID doesn't match this toy. Check the sticker inside the lid." });

  takeAttempt(messageKey, MESSAGES_PER_TOY, MESSAGE_WINDOW_MS);
  return { status: "posted", firstName, town: town || null, message: toPosted(content) };
}
