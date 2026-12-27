import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { VoiceNote } from "@/lib/validation/voice";

import { removeRecording, storeRecording } from "./voice-notes";

/** Who a message pass belongs to, shown as "Posting as …". */
export type PassHolder = { firstName: string; town: string | null };

/**
 * Checks a message pass against the database: right toy, not expired, not
 * used. Returns who it belongs to, or null.
 */
export async function getPassHolder(code: string, logId: number, passHash: string): Promise<PassHolder | null> {
  const { data, error } = await createAdminClient().rpc("message_pass", {
    p_qr_code: code,
    p_log_id: logId,
    p_token_hash: passHash,
  });

  if (error) throw new Error(`Message pass check failed: ${error.code}`);
  const row: unknown = Array.isArray(data) ? data[0] : null;
  if (!row || typeof row !== "object") return null;

  const { first_name: firstName, town } = row as { first_name: unknown; town: unknown };
  if (typeof firstName !== "string") return null;
  return { firstName, town: typeof town === "string" ? town : null };
}

/** Posts a message with the family's pass and spends it. False if the pass isn't valid. */
export async function postMessageWithPass(code: string, logId: number, passHash: string, body: string): Promise<boolean> {
  const { data, error } = await createAdminClient().rpc("post_message_with_pass", {
    p_qr_code: code,
    p_log_id: logId,
    p_token_hash: passHash,
    p_body: body,
  });

  if (error) throw new Error(`Posting a message failed: ${error.code}`);
  return data === true;
}

export type MessageByToyId = {
  code: string;
  toyId: string;
  firstName: string;
  town: string | null;
  body: string;
};

/** Posts a message when the Toy ID matches the toy. False if it doesn't. */
export async function postMessageWithToyId({ code, toyId, firstName, town, body }: MessageByToyId): Promise<boolean> {
  const { data, error } = await createAdminClient().rpc("post_message_with_toy_id", {
    p_qr_code: code,
    p_toy_id: toyId,
    p_first_name: firstName,
    p_town: town ?? "",
    p_body: body,
  });

  if (error) throw new Error(`Posting a message failed: ${error.code}`);
  return data === true;
}

/** Posts a voice note with the family's pass and spends it. False if the pass isn't valid. */
export async function postVoiceWithPass(code: string, logId: number, passHash: string, note: VoiceNote): Promise<boolean> {
  return saveVoice(code, note, "post_voice_with_pass", {
    p_qr_code: code,
    p_log_id: logId,
    p_token_hash: passHash,
  });
}

export type VoiceByToyId = Omit<MessageByToyId, "body"> & { note: VoiceNote };

/** Posts a voice note when the Toy ID matches the toy. False if it doesn't. */
export async function postVoiceWithToyId({ code, toyId, firstName, town, note }: VoiceByToyId): Promise<boolean> {
  return saveVoice(code, note, "post_voice_with_toy_id", {
    p_qr_code: code,
    p_toy_id: toyId,
    p_first_name: firstName,
    p_town: town ?? "",
  });
}

/**
 * Stores the recording, then its message. The caller has already proved the
 * family has the toy; the database function checks again as it saves. If the
 * message isn't saved, the recording is removed.
 */
async function saveVoice(
  code: string,
  note: VoiceNote,
  save: "post_voice_with_pass" | "post_voice_with_toy_id",
  proof: Record<string, string | number>,
): Promise<boolean> {
  const path = await storeRecording(code, note.bytes, note.type);

  const { data, error } = await createAdminClient().rpc(save, {
    ...proof,
    p_path: path,
    p_mime: note.type,
    p_seconds: note.seconds,
    p_peaks: note.peaks,
  });

  if (error || data !== true) {
    try {
      await removeRecording(path);
    } catch (cleanupError) {
      // Left in the private bucket, linked to no message: log it for clearing by hand.
      console.error("orphaned recording", { path, error: cleanupError instanceof Error ? cleanupError.message : "unknown" });
    }
  }
  if (error) throw new Error(`Posting a voice note failed: ${error.code}`);
  return data === true;
}
