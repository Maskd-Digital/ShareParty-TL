import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";
import { isToyCode } from "@/lib/validation/toy";

export { FAMILY_GOAL } from "@/lib/passport";

/** A family that logged the toy. First name only, never contact details. */
export type Owner = {
  firstName: string;
  town: string | null; // optional when logging
  month: string; // YYYY-MM
};

export type MessageContent =
  | { kind: "written"; text: string }
  | {
      kind: "voice";
      audioSrc: string; // checks approval on every play; never a storage link
      seconds: number;
      peaks: number[]; // waveform bars, 0 to 100
      transcript: string | null; // null only in the family's own preview
    };

/** An approved message. Pending messages never reach public pages. */
export type Message = Owner & { id: string } & MessageContent;

/** Public view of one toy unit, as shown on the toy page. */
export type ToyPassport = {
  name: string;
  kind: "jigsaw" | "cubes";
  pieces: number;
  ageMin: number | null; // null until confirmed
  sku: string; // the product, e.g. SP-JIG-016-001; the Toy ID stays private
  story: string;
  image?: { src: string; alt: string };
  owners: Owner[]; // oldest first
  messages: Message[]; // newest first, at most LATEST_MESSAGES
};

/** The toy page shows the newest few; the journey page will page through all. */
const LATEST_MESSAGES = 10;

// Exactly the columns the toy page needs; toy_id (the private Toy ID) is never selected.
const TOY_SELECT =
  "toy_types!inner(name, kind, pieces, age_min, sku, story, image_path, image_alt)," +
  "toy_logs(first_name, town, logged_at, status)," +
  "messages(id, first_name, town, kind, body, voice_seconds, voice_peaks, transcript, created_at, status)";

/** Looks up a toy by the code in its QR link. Returns null if unknown. */
export async function getToyPassport(code: string): Promise<ToyPassport | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`toy-${code}`);

  if (!isToyCode(code)) return null;

  const { data, error } = await createAdminClient()
    .from("toys")
    .select(TOY_SELECT)
    .eq("qr_code", code)
    // Public pages show approved families and messages only.
    .eq("toy_logs.status", "approved")
    .eq("messages.status", "approved")
    .order("logged_at", { referencedTable: "toy_logs", ascending: true })
    .order("created_at", { referencedTable: "messages", ascending: false })
    .limit(LATEST_MESSAGES, { referencedTable: "messages" })
    .maybeSingle();

  if (error) throw new Error(`Toy lookup failed: ${error.code}`);
  if (!data) return null;

  return toPassport(code, data);
}

/**
 * Finds the QR link code for a Toy ID, or null if no toy has that ID.
 * Not cached: every attempt should reach the rate limiter and the lookup.
 */
export async function findToyCodeById(toyId: string): Promise<string | null> {
  const { data, error } = await createAdminClient()
    .from("toys")
    .select("qr_code")
    .eq("toy_id", toyId)
    .maybeSingle();

  if (error) throw new Error(`Toy ID lookup failed: ${error.code}`);
  return typeof data?.qr_code === "string" ? data.qr_code : null;
}

export type NewLog = {
  code: string; // from the QR link
  toyId: string; // typed from the sticker, already validated
  firstName: string;
  town: string | null;
  passHash: string; // hash of the message pass this log issues
};

/**
 * Adds a family to a toy's journey, waiting for staff review. Returns their
 * place (1 for the first family) and the log's id, or null if the Toy ID
 * isn't this toy's.
 */
export async function logToy({ code, toyId, firstName, town, passHash }: NewLog): Promise<{
  place: number;
  logId: number;
} | null> {
  const { data, error } = await createAdminClient().rpc("log_toy", {
    p_qr_code: code,
    p_toy_id: toyId,
    p_first_name: firstName,
    p_town: town ?? "",
    p_token_hash: passHash,
  });

  if (error) throw new Error(`Logging a toy failed: ${error.code}`);
  const row: unknown = Array.isArray(data) ? data[0] : null;
  if (!row || typeof row !== "object") return null;

  const { place, log_id: logId } = row as { place: unknown; log_id: unknown };
  return typeof place === "number" && typeof logId === "number" ? { place, logId } : null;
}

// Rows arrive untyped from PostgREST; check the shape before trusting it.
function toPassport(code: string, row: unknown): ToyPassport {
  const r = row as {
    toy_types: {
      name: string;
      kind: "jigsaw" | "cubes";
      pieces: number;
      age_min: number | null;
      sku: string;
      story: string;
      image_path: string | null;
      image_alt: string | null;
    };
    toy_logs: { first_name: string; town: string | null; logged_at: string }[];
    messages: MessageRow[];
  };
  const type = r.toy_types;

  if (!type || typeof type.name !== "string" || !Array.isArray(r.toy_logs) || !Array.isArray(r.messages)) {
    throw new Error("Toy row has an unexpected shape");
  }

  return {
    name: type.name,
    kind: type.kind === "cubes" ? "cubes" : "jigsaw",
    pieces: type.pieces,
    ageMin: type.age_min,
    sku: type.sku,
    story: type.story,
    image: type.image_path && type.image_alt ? { src: type.image_path, alt: type.image_alt } : undefined,
    owners: r.toy_logs.map((log) => ({
      firstName: log.first_name,
      town: log.town,
      month: log.logged_at.slice(0, 7),
    })),
    messages: r.messages.map((message) => ({
      id: String(message.id),
      firstName: message.first_name,
      town: message.town,
      month: message.created_at.slice(0, 7),
      ...toContent(code, message),
    })),
  };
}

type MessageRow = {
  id: number;
  first_name: string;
  town: string | null;
  kind: "written" | "voice";
  body: string | null;
  voice_seconds: number | null;
  voice_peaks: number[] | null;
  transcript: string | null;
  created_at: string;
};

function toContent(code: string, message: MessageRow): MessageContent {
  if (message.kind !== "voice") return { kind: "written", text: message.body ?? "" };
  return {
    kind: "voice",
    audioSrc: `/toy/${code}/voice/${message.id}`,
    seconds: message.voice_seconds ?? 0,
    peaks: message.voice_peaks ?? [],
    transcript: message.transcript,
  };
}
