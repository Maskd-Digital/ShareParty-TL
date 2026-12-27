"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { toPeaks, VOICE_MAX_SECONDS } from "@/lib/validation/voice";

export type Recording = { blob: Blob; url: string; seconds: number; peaks: number[] };

export type RecorderState =
  | { status: "idle"; problem?: "short" | "failed" }
  | { status: "starting" }
  | { status: "recording"; elapsed: number }
  | { status: "review"; recording: Recording }
  | { status: "unavailable"; reason: "blocked" | "missing" };

// MP4 first: every phone plays it, while older iPhones may not play WebM.
const TYPES = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"];
const BITS_PER_SECOND = 64_000; // clear speech at about 0.5 MB a minute
const TICK_MS = 100;

/** Records from the microphone with the browser's own recorder, up to 60 seconds. */
export function useRecorder() {
  const [state, setState] = useState<RecorderState>({ status: "idle" });
  // Ends the current recording, or cancels one still waiting for permission.
  const endRef = useRef<(() => void) | null>(null);
  const urlRef = useRef<string | null>(null);

  const stop = useCallback(() => endRef.current?.(), []);

  /** Throws the recording away, ready for another go. */
  const reset = useCallback(() => {
    endRef.current?.();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setState({ status: "idle" });
  }, []);

  const start = useCallback(async () => {
    if (endRef.current) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;

    const mimeType =
      typeof MediaRecorder === "undefined" ? undefined : TYPES.find((type) => MediaRecorder.isTypeSupported(type));
    // mediaDevices is missing in some in-app browsers and without HTTPS.
    if (!mimeType || !navigator.mediaDevices) return setState({ status: "unavailable", reason: "missing" });

    let cancelled = false;
    endRef.current = () => {
      cancelled = true;
    };
    setState({ status: "starting" });

    // Made during the tap: Safari keeps it silent otherwise.
    const audio = new AudioContext();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      endRef.current = null;
      void audio.close();
      const blocked = error instanceof DOMException && error.name === "NotAllowedError";
      return setState({ status: "unavailable", reason: blocked ? "blocked" : "missing" });
    }

    let ticker: ReturnType<typeof setInterval> | undefined;
    // The microphone light must never stay on after we're done.
    const release = () => {
      clearInterval(ticker);
      document.removeEventListener("visibilitychange", stopWhenHidden);
      stream.getTracks().forEach((track) => track.stop());
      void audio.close();
      endRef.current = null;
    };
    const stopWhenHidden = () => {
      if (document.hidden) endRef.current?.();
    };
    if (cancelled) {
      release();
      return setState({ status: "idle" });
    }

    try {
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: BITS_PER_SECOND });
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const wave = new Float32Array(analyser.fftSize);

      const chunks: Blob[] = [];
      const samples: number[] = [];
      const startedAt = performance.now();
      const elapsed = () => (performance.now() - startedAt) / 1000;
      let length = 0;

      const end = () => {
        if (recorder.state === "inactive") return;
        length = elapsed();
        recorder.stop();
      };

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        length ||= elapsed(); // the browser stopped it: a call, or the microphone was unplugged
        release();
        const blob = new Blob(chunks, { type: mimeType.split(";")[0] });
        if (blob.size === 0) return setState({ status: "idle", problem: "failed" });
        if (length < 1) return setState({ status: "idle", problem: "short" });
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        const seconds = Math.min(VOICE_MAX_SECONDS, Math.round(length));
        setState({ status: "review", recording: { blob, url, seconds, peaks: toPeaks(samples) } });
      };

      endRef.current = end;
      document.addEventListener("visibilitychange", stopWhenHidden);
      stream.getAudioTracks()[0]?.addEventListener("ended", end);

      recorder.start();
      setState({ status: "recording", elapsed: 0 });
      ticker = setInterval(() => {
        analyser.getFloatTimeDomainData(wave);
        samples.push(Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length));
        if (elapsed() >= VOICE_MAX_SECONDS) return end();
        setState({ status: "recording", elapsed: elapsed() });
      }, TICK_MS);
    } catch {
      release();
      setState({ status: "idle", problem: "failed" });
    }
  }, []);

  // Leaving the page ends the recording and frees the microphone.
  useEffect(() => () => endRef.current?.(), []);

  return { state, start, stop, reset };
}
