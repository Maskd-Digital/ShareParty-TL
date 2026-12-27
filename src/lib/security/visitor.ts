import "server-only";

import { headers } from "next/headers";

// Toy ID tries, shared by the landing page and the log form: 10 per
// 10 minutes per visitor, so IDs can't be guessed in bulk.
export const TOY_ID_ATTEMPTS = 10;
export const TOY_ID_WINDOW_MS = 10 * 60 * 1000;

/** Identifies a visitor for rate limiting only; never stored or logged. */
export async function visitorKey(): Promise<string> {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
