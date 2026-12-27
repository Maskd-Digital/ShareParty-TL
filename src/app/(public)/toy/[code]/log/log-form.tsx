"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { recallToyId, ToyIdField } from "@/components/passport/toy-id-field";
import { StickerHint } from "@/components/passport/sticker-hint";
import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { Note } from "@/components/ui/note";
import { FieldError, TextField } from "@/components/ui/text-field";
import { FIRST_NAME_MAX, TOWN_MAX } from "@/lib/validation/family";

import { type LogField, type LogState, logToyAction } from "./actions";
import { LogDone } from "./log-done";

// The remembered ID doesn't change while the page is open.
const noSubscription = () => () => {};

const EMPTY: LogState = { status: "editing", values: { toyId: "", firstName: "", town: "" }, errors: {} };
const FIELD_IDS: Record<LogField, string> = { toyId: "toy-id", firstName: "first-name", town: "town", consent: "consent" };

type LogFormProps = {
  code: string;
  onReplayIntro: () => void;
  focusOnMount: boolean; // after the intro, so keyboard and screen reader users land here
};

/** Toy ID, first name, town and consent; then the confirmation. */
export function LogForm({ code, onReplayIntro, focusOnMount }: LogFormProps) {
  const [state, formAction, pending] = useActionState(logToyAction.bind(null, code), EMPTY);
  // Filled in when the family typed the ID on the landing page in this tab;
  // read on the client only, since the server can't see this tab's storage.
  const remembered = useSyncExternalStore(noSubscription, recallToyId, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const toyId = typed ?? remembered;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  // After a failed submit, move focus to the first thing to fix.
  useEffect(() => {
    if (state.status !== "editing") return;
    if (state.formError) return alertRef.current?.focus();
    const first = (Object.keys(FIELD_IDS) as LogField[]).find((field) => state.errors[field]);
    if (first) document.getElementById(FIELD_IDS[first])?.focus();
  }, [state]);

  if (state.status === "logged") return <LogDone code={code} place={state.place} />;

  const errors = pending ? {} : state.errors;

  return (
    <form action={formAction} noValidate className="rounded-panel border border-line bg-white p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-section text-forest">
          Your family
        </h2>
        <button
          type="button"
          onClick={onReplayIntro}
          className="min-h-12 shrink-0 text-small font-bold text-forest underline underline-offset-4"
        >
          How it works
        </button>
      </div>

      {state.formError && !pending && (
        <p ref={alertRef} tabIndex={-1} role="alert" className="mt-4 flex gap-2 rounded-sp bg-rust/10 p-4 text-small text-ink">
          <AlertIcon className="size-5 shrink-0 text-rust" />
          {state.formError}
        </p>
      )}

      <div className="mt-6">
        <ToyIdField value={toyId} onChange={setTyped} error={errors.toyId} errorKey={state} />
      </div>

      <div className="mt-4">
        <Note>
          <span className="flex items-center gap-4">
            <StickerHint />
            Look for the TOY ID box on the sticker inside the lid, next to the QR code.
          </span>
        </Note>
      </div>

      <TextField
        id={FIELD_IDS.firstName}
        name="firstName"
        label="First name"
        hint="Just a first name, like on the lid. No surnames."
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

      <div className="mt-6">
        <label htmlFor={FIELD_IDS.consent} className="flex min-h-12 cursor-pointer items-start gap-3">
          <input
            id={FIELD_IDS.consent}
            name="consent"
            type="checkbox"
            value="yes"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            className="mt-0.5 size-6 shrink-0 accent-forest"
          />
          <span className="text-small">
            Show my first name and town on this toy&rsquo;s page, where anyone who scans it can
            see them. Our team checks every name first.
          </span>
        </label>
        {errors.consent && <FieldError id="consent-error">{errors.consent}</FieldError>}
      </div>

      <Button type="submit" disabled={pending} className="mt-8">
        {pending ? "Logging…" : "Log toy and continue"}
      </Button>
    </form>
  );
}
