"use client";

import { useRef } from "react";

import { AlertIcon } from "@/components/ui/icons";
import { useShake } from "@/lib/motion/use-shake";
import { EXAMPLE_TOY_ID, formatToyId } from "@/lib/validation/toy-id";

type ToyIdFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Changes on every failed submit, so the field shakes each time. */
  errorKey?: unknown;
  inputRef?: React.Ref<HTMLInputElement>;
};

/** The TOY ID box, as on the sticker: tidies the ID as it is typed. */
export function ToyIdField({ value, onChange, error, errorKey, inputRef }: ToyIdFieldProps) {
  const shakeRef = useRef<HTMLDivElement>(null);
  useShake(shakeRef, error ? errorKey : null);

  return (
    <div>
      <label htmlFor="toy-id" className="caps-label text-forest">
        Toy ID
      </label>
      <p id="toy-id-hint" className="mt-1 text-small text-moss">
        Printed on the sticker inside the lid, like{" "}
        <span className="whitespace-nowrap">{EXAMPLE_TOY_ID}</span>.
      </p>

      <div ref={shakeRef}>
        <input
          ref={inputRef}
          id="toy-id"
          name="toyId"
          value={value}
          onChange={(e) => onChange(formatToyId(e.target.value))}
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "toy-id-hint toy-id-error" : "toy-id-hint"}
          className={`mt-3 min-h-12 w-full rounded-sp border-[1.5px] bg-white px-4 font-bold tracking-[0.12em] text-ink ${
            error ? "border-rust" : "border-forest"
          }`}
        />
      </div>

      {/* Error under the field, in words and an icon, never colour alone. */}
      {error && (
        <p id="toy-id-error" className="mt-2 flex gap-2 text-small text-rust">
          <AlertIcon className="size-5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// The landing page hands the typed ID to the log form in this tab only:
// never in the URL, where it would end up in history and logs.
const HANDOFF_KEY = "sp-toy-id";

export function rememberToyId(toyId: string) {
  try {
    sessionStorage.setItem(HANDOFF_KEY, toyId);
  } catch {
    // Storage can be off (private browsing); the family just types it again.
  }
}

export function recallToyId(): string {
  try {
    return formatToyId(sessionStorage.getItem(HANDOFF_KEY) ?? "");
  } catch {
    return "";
  }
}

export function forgetToyId() {
  try {
    sessionStorage.removeItem(HANDOFF_KEY);
  } catch {
    // Nothing to clear.
  }
}
