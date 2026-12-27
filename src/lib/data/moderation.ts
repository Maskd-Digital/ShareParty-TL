import "server-only";

import { requireStaff } from "@/lib/auth/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ReviewStatus, ReviewView } from "@/lib/validation/review";

// Every function here starts with requireStaff(): these reads and writes use
// the secret key, so nothing else stands between a visitor and pending items.

export type ReviewContent =
  | { kind: "written"; text: string }
  | { kind: "voice"; seconds: number; peaks: number[]; transcript: string | null };

/** One name or message in the queue. */
export type ReviewItem = {
  id: number;
  status: ReviewStatus;
  firstName: string;
  town: string | null;
  sentAt: string; // ISO time
  toyCode: string;
  toyName: string;
  rejectReason: string | null;
  content: ReviewContent | null; // null for a name on a toy's journey
};

const TABLES = {
  messages: { name: "messages", sentAt: "created_at" },
  names: { name: "toy_logs", sentAt: "logged_at" },
} as const;

const TOY = "toys!inner(qr_code, toy_types!inner(name))";
const SELECTS = {
  messages: `id, status, first_name, town, reject_reason, sent_at:created_at, kind, body, voice_seconds, voice_peaks, transcript, ${TOY}`,
  names: `id, status, first_name, town, reject_reason, sent_at:logged_at, ${TOY}`,
} as const;

/** Items with a status: pending oldest first, decided ones latest first. */
export async function listForReview(
  view: ReviewView,
  status: ReviewStatus,
  limit: number,
): Promise<{ items: ReviewItem[]; hasMore: boolean }> {
  await requireStaff();

  const table = TABLES[view];
  const pending = status === "pending";
  const { data, error } = await createAdminClient()
    .from(table.name)
    .select(SELECTS[view])
    .eq("status", status)
    .order(pending ? table.sentAt : "reviewed_at", { ascending: pending, nullsFirst: false })
    .order("id", { ascending: pending })
    .limit(limit + 1); // one extra says whether there is more

  if (error) throw new Error(`Review list failed: ${error.code}`);
  const rows: unknown[] = data ?? [];
  return { items: rows.slice(0, limit).map(toReviewItem), hasMore: rows.length > limit };
}

export type Decision = {
  view: ReviewView;
  id: number;
  from: ReviewStatus; // what the reviewer saw
} & ({ to: "approved"; transcript: string | null } | { to: "rejected"; reason: string });

export type DecisionResult =
  | { result: "done"; toyCode: string }
  | { result: "changed" } // someone else decided first, or it is gone
  | { result: "needs-transcript" };

/** Approves or rejects one item, only if it is still as the reviewer saw it. */
export async function decide(decision: Decision): Promise<DecisionResult> {
  const staff = await requireStaff();
  const { view, id, from } = decision;
  const db = createAdminClient();

  const changes: Record<string, string | null> = {
    status: decision.to,
    reviewed_by: staff.userId,
    reviewed_at: new Date().toISOString(),
    reject_reason: decision.to === "rejected" ? decision.reason : null,
  };

  // A voice note goes public only with a transcript (the database insists too).
  if (view === "messages" && decision.to === "approved") {
    const { data, error } = await db.from("messages").select("kind").eq("id", id).maybeSingle();
    if (error) throw new Error(`Review lookup failed: ${error.code}`);
    if (!data) return { result: "changed" };
    if (data.kind === "voice") {
      if (!decision.transcript) return { result: "needs-transcript" };
      changes.transcript = decision.transcript;
    }
  }

  const { data, error } = await db
    .from(TABLES[view].name)
    .update(changes)
    .eq("id", id)
    .eq("status", from)
    .select("toys!inner(qr_code)")
    .maybeSingle();

  if (error) throw new Error(`Review decision failed: ${error.code}`);
  if (!data) return { result: "changed" };
  return { result: "done", toyCode: (data as unknown as { toys: { qr_code: string } }).toys.qr_code };
}

// Rows arrive untyped from PostgREST; check the shape before trusting it.
function toReviewItem(row: unknown): ReviewItem {
  const r = row as {
    id: number;
    status: ReviewStatus;
    first_name: string;
    town: string | null;
    reject_reason: string | null;
    sent_at: string;
    toys: { qr_code: string; toy_types: { name: string } };
    kind?: "written" | "voice";
    body?: string | null;
    voice_seconds?: number | null;
    voice_peaks?: number[] | null;
    transcript?: string | null;
  };
  if (typeof r.id !== "number" || typeof r.toys?.toy_types?.name !== "string") {
    throw new Error("Review row has an unexpected shape");
  }

  let content: ReviewContent | null = null;
  if (r.kind === "voice") {
    content = {
      kind: "voice",
      seconds: r.voice_seconds ?? 0,
      peaks: r.voice_peaks ?? [],
      transcript: r.transcript ?? null,
    };
  } else if (r.kind) {
    content = { kind: "written", text: r.body ?? "" };
  }

  return {
    id: r.id,
    status: r.status,
    firstName: r.first_name,
    town: r.town,
    sentAt: r.sent_at,
    toyCode: r.toys.qr_code,
    toyName: r.toys.toy_types.name,
    rejectReason: r.reject_reason,
    content,
  };
}
