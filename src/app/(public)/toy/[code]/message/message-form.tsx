"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Recorder } from "@/components/passport/recorder";
import { recallToyId, ToyIdField } from "@/components/passport/toy-id-field";
import { useRecorder } from "@/components/passport/use-recorder";
import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { SegmentedToggle } from "@/components/ui/segmented-toggle";
import { FieldError, TextField } from "@/components/ui/text-field";
import type { PassHolder } from "@/lib/data/messages";
import type { MessageContent } from "@/lib/data/toys";
import { useShake } from "@/lib/motion/use-shake";
import { FIRST_NAME_MAX, TOWN_MAX } from "@/lib/validation/family";
import { MESSAGE_MAX, messageLength } from "@/lib/validation/message";

import { type MessageField, type MessageState, postMessageAction } from "./actions";
import { MessageSent } from "./message-sent";

const FIELD_IDS: Record<MessageField, string> = {
  voice: "voice-recorder",
  toyId: "toy-id",
  firstName: "first-name",
  town: "town",
  body: "message",
  consent: "consent",
};
const KINDS = [
  { value: "voice", label: "Voice" },
  { value: "written", label: "Written" },
] as const;
type Kind = (typeof KINDS)[number]["value"];

const noSubscription = () => () => {};

type MessageFormProps = {
  code: string;
  holder: PassHolder | null; // set when the family has a valid pass from logging
};

/** A recording or a written message, with the Toy ID and name only when there is no pass. */
export function MessageForm({ code, holder }: MessageFormProps) {
  const [state, formAction, pending] = useActionState<MessageState, FormData>(
    async (prev, formData) => {
      try {
        return await postMessageAction(code, prev, formData);
      } catch {
        // The connection dropped: keep the page, so the recording isn't lost.
        if (prev.status !== "editing") return prev;
        const typed = (name: string) => String(formData.get(name) ?? "");
        const values = { toyId: typed("toyId"), firstName: typed("firstName"), town: typed("town"), body: typed("body") };
        return { ...prev, values, errors: {}, formError: "We couldn't send your message. Check your connection, then post it again." };
      }
    },
    {
      status: "editing",
      needsToyId: !holder,
      values: { toyId: "", firstName: "", town: "", body: "" },
      errors: {},
    },
  );
  const [kind, setKind] = useState<Kind>("voice");
  const recorder = useRecorder();
  // The submit result whose recording has since been replaced: its error is out of date.
  const [replacedState, setReplacedState] = useState<MessageState | null>(null);
  const recording = recorder.state.status === "review" ? recorder.state.recording : null;
  const isRecording = recorder.state.status === "recording" || recorder.state.status === "starting";

  const remembered = useSyncExternalStore(noSubscription, recallToyId, () => "");
  const [typedId, setTypedId] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const alertRef = useRef<HTMLParagraphElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const errors = pending || state.status !== "editing" ? {} : state.errors;
  useShake(bodyRef, errors.body ? state : null);

  // After a failed submit, move focus to the first thing to fix.
  useEffect(() => {
    if (state.status !== "editing") return;
    if (state.formError) return alertRef.current?.focus();
    const first = (Object.keys(FIELD_IDS) as MessageField[]).find((field) => state.errors[field]);
    if (first) document.getElementById(FIELD_IDS[first])?.focus();
  }, [state]);

  if (state.status === "posted") {
    const { firstName, town, message } = state;
    const content: MessageContent =
      message.kind === "voice" ? { ...message, audioSrc: recording?.url ?? "", transcript: null } : message;
    return <MessageSent code={code} firstName={firstName} town={town} content={content} />;
  }

  function changeKind(next: Kind) {
    recorder.stop(); // keeps what was recorded, in case they switch back
    setKind(next);
  }

  function submit(formData: FormData) {
    if (kind === "voice" && recording) {
      formData.set("voice", recording.blob);
      formData.set("voiceSeconds", String(recording.seconds));
      formData.set("voicePeaks", recording.peaks.join(","));
    }
    formAction(formData);
  }

  const needsToyId = state.needsToyId;
  const used = messageLength(body);
  const left = MESSAGE_MAX - used;

  return (
    <>
      <form action={submit} noValidate className="rounded-panel border border-line bg-white p-6 sm:p-8">
        <h2 className="font-display text-section text-forest">Your message</h2>
        {holder && !needsToyId && (
          <p className="mt-2 text-small text-moss">
            Posting as <span className="font-bold text-forest">{holder.firstName}</span>
            {holder.town && `, ${holder.town}`}
          </p>
        )}

        {state.formError && !pending && (
          <p ref={alertRef} tabIndex={-1} role="alert" className="mt-4 flex gap-2 rounded-sp bg-rust/10 p-4 text-small text-ink">
            <AlertIcon className="size-5 shrink-0 text-rust" />
            {state.formError}
          </p>
        )}

        <div className="mt-6">
          <SegmentedToggle name="kind" legend="How to leave your message" options={KINDS} value={kind} onChange={changeKind} />
        </div>

        {kind === "voice" ? (
          <div className="mt-6">
            <Recorder
              recorder={recorder}
              id={FIELD_IDS.voice}
              error={state === replacedState ? undefined : errors.voice}
              disabled={pending}
              onStart={() => setReplacedState(state)}
            />
          </div>
        ) : (
          <div className="mt-6" ref={bodyRef}>
            <label htmlFor={FIELD_IDS.body} className="caps-label text-forest">
              Message
            </label>
            <p id="message-hint" className="mt-1 text-small text-moss">
              What did you love? A tip for the tricky part? Leave out surnames, links and phone
              numbers.
            </p>
            <textarea
              id={FIELD_IDS.body}
              name="body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              aria-invalid={Boolean(errors.body)}
              aria-describedby={`message-hint message-count${errors.body ? " message-error" : ""}`}
              className={`mt-3 w-full resize-y rounded-sp border-[1.5px] bg-white p-4 text-ink ${
                errors.body || left < 0 ? "border-rust" : "border-forest"
              }`}
            />
            <p id="message-count" className={`mt-1 text-right text-small ${left < 0 ? "font-bold text-rust" : "text-moss"}`}>
              {used} / {MESSAGE_MAX}
              {/* Spoken only near the limit, so typing isn't read out letter by letter. */}
              {left <= 20 && (
                <span className="sr-only" aria-live="polite">
                  {left >= 0 ? `${left} characters left` : `${-left} characters too many`}
                </span>
              )}
            </p>
            {errors.body && <FieldError id="message-error">{errors.body}</FieldError>}
          </div>
        )}

        {needsToyId && (
          <div className="mt-6 border-t border-line pt-6">
            <p className="text-small text-moss">
              So we know you have the toy, add its Toy ID and your first name.
            </p>
            <div className="mt-4">
              <ToyIdField value={typedId ?? remembered} onChange={setTypedId} error={errors.toyId} errorKey={state} />
            </div>
            <TextField
              id={FIELD_IDS.firstName}
              name="firstName"
              label="First name"
              hint="Just a first name, like on the lid."
              autoComplete="given-name"
              maxLength={FIRST_NAME_MAX}
              defaultValue={state.values.firstName}
              error={errors.firstName}
            />
            <TextField
              id={FIELD_IDS.town}
              name="town"
              label="Town (optional)"
              hint="Where the toy is now, like Kandy. Never your address."
              autoComplete="address-level2"
              maxLength={TOWN_MAX}
              defaultValue={state.values.town}
              error={errors.town}
            />
          </div>
        )}

        <div className="mt-6">
          <label htmlFor={FIELD_IDS.consent} className="flex min-h-12 cursor-pointer items-start gap-3">
            {/* Keyed: voice asks for more, so a tick for written words doesn't carry over. */}
            <input
              key={kind}
              id={FIELD_IDS.consent}
              name="consent"
              type="checkbox"
              value="yes"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="mt-0.5 size-6 shrink-0 accent-forest"
            />
            <span className="text-small">
              Share my message with anyone who has this toy&rsquo;s QR code, once our team has
              checked it.
              {kind === "voice" && " If a child is speaking, I'm their parent or guardian and I agree."}
            </span>
          </label>
          {errors.consent && <FieldError id="consent-error">{errors.consent}</FieldError>}
        </div>

        <Button type="submit" disabled={pending || isRecording} className="mt-8">
          {pending ? "Posting…" : "Post message"}
        </Button>
        <p className="mt-3 text-small text-moss">Staff review it before it appears.</p>
      </form>

      {/* A message is optional; only offered until one is posted. */}
      <p className="mt-6 text-center">
        <Link
          href={`/toy/${code}/pass-on`}
          className="inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
        >
          Skip the message and pass it on
        </Link>
      </p>
    </>
  );
}
