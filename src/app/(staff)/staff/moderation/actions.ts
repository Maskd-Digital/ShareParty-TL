"use server";

import { refresh, updateTag } from "next/cache";

import { NotStaffError } from "@/lib/auth/staff";
import { decide, type DecisionResult } from "@/lib/data/moderation";
import {
  parseId,
  parseStaffText,
  parseStatus,
  parseView,
  REASON_MAX,
  TRANSCRIPT_MAX,
} from "@/lib/validation/review";

export type ReviewState = {
  itemId: number | null; // which item an error belongs to
  done?: string;
  error?: string;
  field?: "transcript" | "reason";
};

const text = (formData: FormData, name: string, max: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
};

/** Approves or rejects a name or message. decide() checks that the caller is staff. */
export async function reviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const view = parseView(formData.get("view"));
  const id = parseId(formData.get("id"));
  const from = parseStatus(formData.get("from"));
  const to = parseStatus(formData.get("to"));
  if (!view || !id || !from || !to || to === "pending" || to === from) {
    return { itemId: id, error: "Something was missing. Reload the page and try again." };
  }

  // Twice the limit, so text that is too long is refused instead of cut short.
  const reason = parseStaffText(text(formData, "reason", REASON_MAX * 2), REASON_MAX);
  const typedTranscript = text(formData, "transcript", TRANSCRIPT_MAX * 2);
  const transcript = parseStaffText(typedTranscript, TRANSCRIPT_MAX);

  if (to === "rejected" && !reason) {
    return { itemId: id, field: "reason", error: `Add a reason, up to ${REASON_MAX} characters.` };
  }
  if (to === "approved" && !transcript && typedTranscript.trim() !== "") {
    return { itemId: id, field: "transcript", error: `Keep the transcript to ${TRANSCRIPT_MAX} characters.` };
  }

  let outcome: DecisionResult;
  try {
    outcome = await decide(
      to === "rejected" ? { view, id, from, to, reason: reason ?? "" } : { view, id, from, to: "approved", transcript },
    );
  } catch (error) {
    if (error instanceof NotStaffError) return { itemId: id, error: "You're signed out. Sign in again to review." };
    console.error("review failed", { view, id, error: error instanceof Error ? error.message : "unknown" });
    return { itemId: id, error: "Something went wrong on our side. Nothing was changed. Try again in a minute." };
  }

  if (outcome.result === "needs-transcript") {
    return { itemId: id, field: "transcript", error: "Type what the recording says before you approve it." };
  }
  if (outcome.result === "changed") {
    refresh();
    return { itemId: null, error: "Someone else already reviewed that one. The list is up to date now." };
  }

  // The public page shows the decision on its next visit, not when its cache runs out.
  updateTag(`toy-${outcome.toyCode}`);
  return { itemId: null, done: to === "approved" ? "Approved." : "Rejected." };
}
