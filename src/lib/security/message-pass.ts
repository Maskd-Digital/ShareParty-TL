import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { cookies } from "next/headers";

// The message pass lets a family who just logged a toy post one message
// without typing the Toy ID again. The browser holds a random token in an
// httpOnly cookie scoped to that toy's pages; the database stores only its
// SHA-256 hash, for 24 hours, and spends it when the message is posted.
const COOKIE = "sp_message_pass";
const MAX_AGE_S = 24 * 60 * 60; // matches message_token_expires_at
const VALUE = /^(\d{1,18})\.([A-Za-z0-9_-]{43})$/;

export type MessagePass = { logId: number; tokenHash: string };

export function newPassToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashPassToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function setMessagePass(code: string, logId: number, token: string) {
  (await cookies()).set(COOKIE, `${logId}.${token}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/toy/${code}`,
    maxAge: MAX_AGE_S,
  });
}

/** The pass in this request's cookie, if it is well formed. Not yet checked against the database. */
export async function readMessagePass(): Promise<MessagePass | null> {
  const match = VALUE.exec((await cookies()).get(COOKIE)?.value ?? "");
  if (!match) return null;
  return { logId: Number(match[1]), tokenHash: hashPassToken(match[2]) };
}

export async function clearMessagePass(code: string) {
  (await cookies()).delete({ name: COOKIE, path: `/toy/${code}` });
}
