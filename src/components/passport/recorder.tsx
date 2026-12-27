"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { AlertIcon, MicIcon, StopIcon } from "@/components/ui/icons";
import { Note } from "@/components/ui/note";
import { FieldError } from "@/components/ui/text-field";
import { formatDuration } from "@/lib/format";
import { VOICE_MAX_SECONDS } from "@/lib/validation/voice";

import { AudioPlayer } from "./audio-player";
import type { useRecorder } from "./use-recorder";

const PROBLEMS = {
  short: "That was too short. Hold on a little longer, then stop.",
  failed: "The recording didn't work. Try again, or choose Written.",
} as const;

const UNAVAILABLE = {
  blocked: "Your phone is blocking the microphone. Allow it in your browser settings, or choose Written.",
  missing: "We can't record in this browser. Open the page in Safari or Chrome, or choose Written.",
} as const;

type RecorderProps = {
  recorder: ReturnType<typeof useRecorder>;
  id: string; // on the main button, for focus after an error
  error?: string;
  disabled?: boolean; // while posting
  onStart?: () => void;
};

/** Record, stop, listen back, record again. */
export function Recorder({ recorder, id, error, disabled = false, onStart }: RecorderProps) {
  const { state, start, stop, reset } = recorder;
  const reviewRef = useRef<HTMLParagraphElement>(null);

  // The stop button is gone in review, so focus moves to what replaced it.
  const inReview = state.status === "review";
  const wasRecording = useRef(false);
  useEffect(() => {
    if (inReview && wasRecording.current) reviewRef.current?.focus();
    wasRecording.current = state.status === "recording";
  }, [inReview, state.status]);

  if (state.status === "review") {
    return (
      <div>
        <p ref={reviewRef} tabIndex={-1} className="font-bold text-forest">
          Listen back before you post
        </p>
        <div className="mt-3">
          <AudioPlayer
            src={state.recording.url}
            seconds={state.recording.seconds}
            peaks={state.recording.peaks}
            label="Your recording"
          />
        </div>
        <Button id={id} variant="secondary" onClick={reset} disabled={disabled} className="mt-4">
          Record again
        </Button>
        {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
      </div>
    );
  }

  const recording = state.status === "recording";
  function startRecording() {
    onStart?.();
    void start();
  }

  const problem = state.status === "idle" && state.problem ? PROBLEMS[state.problem] : error;

  return (
    <div className="flex flex-col items-center text-center">
      <button
        id={id}
        type="button"
        onClick={recording ? stop : startRecording}
        disabled={disabled}
        // Not disabled while starting: that would drop keyboard focus. start() ignores a second tap.
        aria-busy={state.status === "starting"}
        aria-describedby={`${id}-hint${problem ? ` ${id}-error` : ""}`}
        className="inline-flex size-24 items-center justify-center rounded-full bg-rust text-white transition-transform duration-150 ease-out active:scale-[0.97] disabled:cursor-wait"
      >
        {recording ? <StopIcon className="size-10" /> : <MicIcon className="size-10" />}
        <span className="sr-only">{recording ? "Stop recording" : "Start recording"}</span>
      </button>

      <p className="mt-4 font-bold text-forest tabular-nums" role="timer">
        {recording ? `${formatDuration(state.elapsed)} / ${formatDuration(VOICE_MAX_SECONDS)}` : "Tap to record"}
      </p>
      <p id={`${id}-hint`} className="mt-1 text-small text-moss">
        {recording
          ? "Tap again to stop."
          : `Up to ${VOICE_MAX_SECONDS} seconds. Leave out surnames, addresses and phone numbers.`}
      </p>
      {/* Spoken once near the end, not every second. */}
      <span className="sr-only" aria-live="polite">
        {recording && state.elapsed >= VOICE_MAX_SECONDS - 10 && "10 seconds left"}
      </span>

      {problem && <FieldError id={`${id}-error`}>{problem}</FieldError>}
      {state.status === "unavailable" && (
        <div role="alert" className="mt-4 text-left">
          <Note>
            <span className="flex gap-2">
              <AlertIcon className="size-5 shrink-0" />
              {UNAVAILABLE[state.reason]}
            </span>
          </Note>
        </div>
      )}
    </div>
  );
}
