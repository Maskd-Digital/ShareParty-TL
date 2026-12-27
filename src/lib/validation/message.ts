// A written message for the next family. Shown publicly once approved, so
// it is tidied, length-limited and kept free of contact details here; staff
// still read every message before it appears.

export const MESSAGE_MAX = 280;

export type MessageCheck =
  | { ok: true; body: string }
  | { ok: false; reason: "empty" | "long" | "contact" };

// Links, emails and phone numbers: personal or off-site details that the
// passport must never carry.
const CONTACT = [
  /https?:\/\/|www\./i,
  /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  /\b[a-z0-9-]+\.(com|lk|net|org|io|co|in|me|app)\b/i,
  /(?:\d[\s().-]*){7,}/,
];

/** Counts characters the way the database does (code points, not UTF-16 units). */
export function messageLength(text: string): number {
  return [...text].length;
}

/** Tidies spacing and removes control characters; keeps single blank lines. */
export function tidyMessage(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function checkMessage(raw: string): MessageCheck {
  const body = tidyMessage(raw);
  if (body === "") return { ok: false, reason: "empty" };
  if (messageLength(body) > MESSAGE_MAX) return { ok: false, reason: "long" };
  if (CONTACT.some((pattern) => pattern.test(body))) return { ok: false, reason: "contact" };
  return { ok: true, body };
}
