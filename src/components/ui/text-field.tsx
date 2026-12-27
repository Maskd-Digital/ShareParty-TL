import { AlertIcon } from "./icons";

type TextFieldProps = {
  id: string;
  name: string;
  label: string;
  hint: string;
  error?: string;
} & Pick<React.ComponentProps<"input">, "autoComplete" | "maxLength" | "defaultValue">;

/** Labelled text input with a hint, and its error underneath. */
export function TextField({ id, name, label, hint, error, ...inputProps }: TextFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className="mt-6">
      <label htmlFor={id} className="caps-label text-forest">
        {label}
      </label>
      <p id={hintId} className="mt-1 text-small text-moss">
        {hint}
      </p>
      <input
        id={id}
        name={name}
        type="text"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        className={`mt-3 min-h-12 w-full rounded-sp border-[1.5px] bg-white px-4 text-ink ${
          error ? "border-rust" : "border-forest"
        }`}
        {...inputProps}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

/** An error under a field: words and an icon, never colour alone. */
export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-2 flex gap-2 text-small text-rust">
      <AlertIcon className="size-5 shrink-0" />
      {children}
    </p>
  );
}
