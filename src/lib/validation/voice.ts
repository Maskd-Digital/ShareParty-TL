// A voice note for the next family: shared limits, and the server's checks on
// what a browser sends. Staff still listen to every recording.

export const VOICE_MAX_SECONDS = 60;
/** Matches the voice-notes bucket. Fits 60 seconds even at a high bit rate. */
export const VOICE_MAX_BYTES = 1_572_864;
/** Bars in the waveform drawing. */
export const VOICE_BARS = 32;

export type VoiceType = "audio/mp4" | "audio/webm";
export const VOICE_EXTENSIONS: Record<VoiceType, string> = { "audio/mp4": "m4a", "audio/webm": "webm" };

/** Reads the file type from its first bytes; the browser's label can't be trusted. */
export function sniffVoiceType(bytes: Uint8Array): VoiceType | null {
  const starts = (offset: number, expected: number[]) => expected.every((byte, i) => bytes[offset + i] === byte);
  if (starts(4, [0x66, 0x74, 0x79, 0x70])) return "audio/mp4"; // "ftyp"
  if (starts(0, [0x1a, 0x45, 0xdf, 0xa3])) return "audio/webm"; // EBML header
  return null;
}

export type VoiceNote = { bytes: Uint8Array; type: VoiceType; seconds: number; peaks: number[] };

export type VoiceCheck = { ok: true; note: VoiceNote } | { ok: false; reason: "empty" | "long" | "unreadable" };

/** Checks the recording fields of the message form. */
export async function checkVoice(formData: FormData): Promise<VoiceCheck> {
  const file = formData.get("voice");
  if (!(file instanceof Blob) || file.size === 0) return { ok: false, reason: "empty" };
  if (file.size > VOICE_MAX_BYTES) return { ok: false, reason: "long" };

  const seconds = parseWhole(formData.get("voiceSeconds"));
  if (seconds === null || seconds < 1) return { ok: false, reason: "unreadable" };
  if (seconds > VOICE_MAX_SECONDS) return { ok: false, reason: "long" };

  const peaks = parsePeaks(formData.get("voicePeaks"));
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffVoiceType(bytes);
  if (!peaks || !type) return { ok: false, reason: "unreadable" };

  return { ok: true, note: { bytes, type, seconds, peaks } };
}

function parseWhole(raw: unknown): number | null {
  return typeof raw === "string" && /^\d{1,3}$/.test(raw) ? Number(raw) : null;
}

/** "0,40,100" -> [0, 40, 100], or null unless it is exactly one value per bar. */
function parsePeaks(raw: unknown): number[] | null {
  if (typeof raw !== "string" || raw.length > VOICE_BARS * 4) return null;
  const peaks = raw.split(",").map(parseWhole);
  if (peaks.length !== VOICE_BARS) return null;
  return peaks.every((peak): peak is number => peak !== null && peak <= 100) ? peaks : null;
}

/** Squeezes loudness samples (0 to 1) into the waveform's bars, loudest = 100. */
export function toPeaks(samples: number[]): number[] {
  const loudest = Math.max(...samples, 0.01); // the floor keeps silence flat
  return Array.from({ length: VOICE_BARS }, (_, bar) => {
    const from = Math.floor((bar * samples.length) / VOICE_BARS);
    const to = Math.max(from + 1, Math.floor(((bar + 1) * samples.length) / VOICE_BARS));
    return Math.round((Math.max(0, ...samples.slice(from, to)) / loudest) * 100);
  });
}
