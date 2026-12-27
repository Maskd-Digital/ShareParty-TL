import { expect, test } from "vitest";

import { checkVoice, sniffVoiceType, toPeaks, VOICE_BARS, VOICE_MAX_BYTES } from "./voice";

const WEBM = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4]);
const MP4 = new Uint8Array([0, 0, 0, 0x1c, 0x66, 0x74, 0x79, 0x70]);
const PEAKS = new Array(VOICE_BARS).fill(40).join(",");

function form(bytes: Uint8Array<ArrayBuffer>, seconds = "12", peaks = PEAKS, type = "audio/webm") {
  const data = new FormData();
  data.set("voice", new Blob([bytes], { type }));
  data.set("voiceSeconds", seconds);
  data.set("voicePeaks", peaks);
  return data;
}

test("reads the type from the bytes, not the label", async () => {
  expect(sniffVoiceType(MP4)).toBe("audio/mp4");
  expect(await checkVoice(form(MP4))).toMatchObject({ ok: true, note: { type: "audio/mp4", seconds: 12 } });
  const html = new TextEncoder().encode("<script>alert(1)</script>");
  expect(await checkVoice(form(html))).toEqual({ ok: false, reason: "unreadable" });
});

test("refuses missing, empty, large and long recordings", async () => {
  expect(await checkVoice(new FormData())).toEqual({ ok: false, reason: "empty" });
  expect(await checkVoice(form(new Uint8Array()))).toEqual({ ok: false, reason: "empty" });
  expect(await checkVoice(form(new Uint8Array(VOICE_MAX_BYTES + 1)))).toEqual({ ok: false, reason: "long" });
  expect(await checkVoice(form(WEBM, "61"))).toEqual({ ok: false, reason: "long" });
});

test.each(["0", "-1", "1.5", "abc", ""])("refuses a length of %j", async (seconds) => {
  expect(await checkVoice(form(WEBM, seconds))).toEqual({ ok: false, reason: "unreadable" });
});

test.each(["", "1,2", PEAKS.replace("40", "101"), PEAKS.replace("40", "x")])("refuses waveform %j", async (peaks) => {
  expect(await checkVoice(form(WEBM, "12", peaks))).toEqual({ ok: false, reason: "unreadable" });
});

test("a waveform always has every bar, from 0 to 100", () => {
  for (const samples of [[], [0.2], [0, 0, 0], Array.from({ length: 600 }, (_, i) => i / 600)]) {
    const peaks = toPeaks(samples);
    expect(peaks).toHaveLength(VOICE_BARS);
    expect(peaks.every((peak) => Number.isInteger(peak) && peak >= 0 && peak <= 100)).toBe(true);
  }
});
