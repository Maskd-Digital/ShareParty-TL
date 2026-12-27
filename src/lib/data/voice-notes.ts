import "server-only";

import { randomUUID } from "node:crypto";

import { requireStaff } from "@/lib/auth/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { VOICE_EXTENSIONS, type VoiceType } from "@/lib/validation/voice";

const BUCKET = "voice-notes";

// Long enough to play a one-minute note a few times; short enough that a
// link copied elsewhere stops working soon.
const LINK_SECONDS = 10 * 60;

/** Stores a recording under a random name and returns its path. */
export async function storeRecording(code: string, bytes: Uint8Array, type: VoiceType): Promise<string> {
  const path = `${code}/${randomUUID()}.${VOICE_EXTENSIONS[type]}`;
  const { error } = await createAdminClient().storage.from(BUCKET).upload(path, bytes, { contentType: type });
  if (error) throw new Error(`Storing a recording failed: ${error.name}`);
  return path;
}

/** Removes a recording whose message couldn't be saved. */
export async function removeRecording(path: string): Promise<void> {
  const { error } = await createAdminClient().storage.from(BUCKET).remove([path]);
  if (error) throw new Error(`Removing a recording failed: ${error.name}`);
}

/** A short-lived link to an approved voice note on this toy, or null. */
export async function approvedRecordingUrl(code: string, messageId: number): Promise<string | null> {
  const { data, error } = await createAdminClient()
    .from("messages")
    .select("voice_path, toys!inner(qr_code)")
    .eq("id", messageId)
    .eq("status", "approved")
    .eq("toys.qr_code", code)
    .maybeSingle();

  if (error) throw new Error(`Voice note lookup failed: ${error.code}`);
  return typeof data?.voice_path === "string" ? signedUrl(data.voice_path) : null;
}

/** Staff only: a short-lived link to any voice note, whatever its status. */
export async function recordingUrlForStaff(messageId: number): Promise<string | null> {
  await requireStaff();

  const { data, error } = await createAdminClient()
    .from("messages")
    .select("voice_path")
    .eq("id", messageId)
    .maybeSingle();

  if (error) throw new Error(`Voice note lookup failed: ${error.code}`);
  return typeof data?.voice_path === "string" ? signedUrl(data.voice_path) : null;
}

async function signedUrl(path: string): Promise<string> {
  const { data, error } = await createAdminClient().storage.from(BUCKET).createSignedUrl(path, LINK_SECONDS);
  if (error) throw new Error(`Voice note link failed: ${error.name}`);
  return data.signedUrl;
}
