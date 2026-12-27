// What staff can type or choose in the moderation queue.
import { messageLength, tidyMessage } from "./message";

export const REVIEW_VIEWS = ["messages", "names"] as const;
export type ReviewView = (typeof REVIEW_VIEWS)[number];

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const TRANSCRIPT_MAX = 1000;
export const REASON_MAX = 200;

export function parseView(raw: unknown): ReviewView | null {
  return REVIEW_VIEWS.find((view) => view === raw) ?? null;
}

export function parseStatus(raw: unknown): ReviewStatus | null {
  return REVIEW_STATUSES.find((status) => status === raw) ?? null;
}

/** A database id from a form or link, or null. */
export function parseId(raw: unknown): number | null {
  if (typeof raw !== "string" || !/^[1-9]\d{0,14}$/.test(raw)) return null;
  return Number(raw);
}

/** Tidied text of 1 to `max` characters, or null. */
export function parseStaffText(raw: string, max: number): string | null {
  const text = tidyMessage(raw);
  return text !== "" && messageLength(text) <= max ? text : null;
}
