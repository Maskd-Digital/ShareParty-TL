"use client";

import { useEffect, useId, useRef, useState } from "react";

import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { formatDuration } from "@/lib/format";

type AudioPlayerProps = {
  src: string;
  seconds: number;
  peaks: number[]; // 0 to 100, one per bar
  label: string; // e.g. "Voice message from Amaya"
  transcript?: string | null;
};

// Only one recording plays at a time across the page.
let playing: HTMLAudioElement | null = null;

/** Play button, waveform and length, with the transcript a tap away. Never autoplays. */
export function AudioPlayer({ src, seconds, peaks, label, transcript }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [failed, setFailed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const transcriptId = useId();

  // Leaving the page stops the sound.
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) return audio.pause();

    if (playing !== audio) playing?.pause();
    playing = audio;
    // After an error (the link may have run out), ask for a fresh one.
    if (failed || audio.error) audio.load();
    setFailed(false);
    try {
      await audio.play();
    } catch (error) {
      // Pausing before the sound starts also lands here; that isn't a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  }

  const progress = seconds > 0 ? Math.min(1, position / seconds) : 0;
  const transcriptOpen = Boolean(transcript) && (showTranscript || failed);

  return (
    <div role="group" aria-label={label}>
      {/* The transcript below is the text alternative. */}
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setPosition(0);
        }}
      />
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-forest text-forest hover:bg-forest/8"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div aria-hidden="true" className="flex h-10 min-w-0 flex-1 items-center gap-0.5">
          {peaks.map((peak, i) => (
            <span
              key={i}
              style={{ height: `${Math.max(8, peak)}%` }}
              className={`min-w-0 flex-1 rounded-full ${i < progress * peaks.length ? "bg-forest" : "bg-moss/50"}`}
            />
          ))}
        </div>
        <span className="text-small text-moss tabular-nums">
          <span className="sr-only">Length </span>
          {formatDuration(isPlaying || position > 0 ? Math.max(0, seconds - position) : seconds)}
        </span>
      </div>

      {failed && (
        <p role="alert" className="mt-3 text-small text-rust">
          This recording won&rsquo;t play here.{" "}
          {transcript ? "You can read it below." : "Try again in a minute."}
        </p>
      )}
      {transcript && (
        <>
          <button
            type="button"
            aria-expanded={transcriptOpen}
            aria-controls={transcriptId}
            onClick={() => setShowTranscript(!transcriptOpen)}
            className="mt-1 inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
          >
            {transcriptOpen ? "Hide the words" : "Read the words"}
          </button>
          <p id={transcriptId} hidden={!transcriptOpen} className="max-w-[65ch] whitespace-pre-line">
            {transcript}
          </p>
        </>
      )}
    </div>
  );
}
