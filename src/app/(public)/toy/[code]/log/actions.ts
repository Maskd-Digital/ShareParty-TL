"use server";

import { logToy } from "@/lib/data/toys";
import { hashPassToken, newPassToken, setMessagePass } from "@/lib/security/message-pass";
import { canAttempt, takeAttempt } from "@/lib/security/rate-limit";
import { TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS, visitorKey } from "@/lib/security/visitor";
import { parseFirstName, parseTown } from "@/lib/validation/family";
import { isToyCode } from "@/lib/validation/toy";
import { parseToyId } from "@/lib/validation/toy-id";

export type LogField = "toyId" | "firstName" | "town" | "consent";

export type LogState =
  | {
      status: "editing";
      values: { toyId: string; firstName: string; town: string }; // kept so nothing is retyped
      errors: Partial<Record<LogField, string>>;
      formError?: string;
    }
  | { status: "logged"; place: number };

// One log per toy per visitor every 12 hours, so a toy's list can't be flooded.
const LOGS_PER_TOY = 1;
const LOG_WINDOW_MS = 12 * 60 * 60 * 1000;

const text = (formData: FormData, name: string, max: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
};

/** Adds the family to the toy's journey once the Toy ID matches the toy. */
export async function logToyAction(code: string, _prev: LogState, formData: FormData): Promise<LogState> {
  const values = {
    toyId: text(formData, "toyId", 32),
    firstName: text(formData, "firstName", 60),
    town: text(formData, "town", 80),
  };
  const editing = (errors: Partial<Record<LogField, string>>, formError?: string): LogState => ({
    status: "editing",
    values,
    errors,
    formError,
  });

  if (!isToyCode(code)) return editing({}, "This toy link isn't right. Scan the QR code on the lid again.");

  // Check every field first, so the family sees all the problems at once.
  const toyId = parseToyId(values.toyId);
  const firstName = parseFirstName(values.firstName);
  const town = parseTown(values.town);
  const errors: Partial<Record<LogField, string>> = {};
  if (!toyId) errors.toyId = "That doesn't look like a Toy ID. It has four parts, like SP-JIG-016-001.";
  if (!firstName) errors.firstName = "Add a first name, using letters only.";
  if (town === null) errors.town = "Use letters only for the town, or leave it empty.";
  if (formData.get("consent") !== "yes") errors.consent = "Tick the box so we can show your name on the toy's page.";
  if (!toyId || !firstName || town === null || errors.consent) return editing(errors);

  const visitor = await visitorKey();
  if (!takeAttempt(`toy-id:${visitor}`, TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS)) {
    return editing({}, "Too many tries. Wait 10 minutes, then try again.");
  }
  const logKey = `toy-log:${visitor}:${code}`;
  if (!canAttempt(logKey, LOGS_PER_TOY)) {
    return editing({}, "This toy was just logged from this phone. Ask the next family to log it on theirs.");
  }

  // The pass lets this family post their message next without the Toy ID.
  const passToken = newPassToken();
  let logged: Awaited<ReturnType<typeof logToy>>;
  try {
    logged = await logToy({ code, toyId, firstName, town: town || null, passHash: hashPassToken(passToken) });
  } catch (error) {
    // The error carries a database code only, never the family's details.
    console.error("log toy failed", { code, error: error instanceof Error ? error.message : "unknown" });
    return editing({}, "Something went wrong on our side. Try again in a minute.");
  }

  // Same reply for any ID that isn't this toy's, so it says nothing about other toys.
  if (!logged) return editing({ toyId: "That ID doesn't match this toy. Check the sticker inside the lid." });

  takeAttempt(logKey, LOGS_PER_TOY, LOG_WINDOW_MS);
  await setMessagePass(code, logged.logId, passToken);
  return { status: "logged", place: logged.place };
}
