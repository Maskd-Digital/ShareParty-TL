"use client";

import { useActionState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";

import { type LoginState, signInAction } from "./actions";

const INPUT = "mt-2 min-h-12 w-full rounded-sp border-[1.5px] border-forest bg-white px-4 text-ink";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, { email: "" } satisfies LoginState);
  const alertRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.error) alertRef.current?.focus();
  }, [state]);

  return (
    <form action={formAction} className="mt-8 rounded-panel border border-line bg-white p-6 sm:p-8">
      {state.error && !pending && (
        <p ref={alertRef} tabIndex={-1} role="alert" className="mb-6 flex gap-2 rounded-sp bg-rust/10 p-4 text-small text-ink">
          <AlertIcon className="size-5 shrink-0 text-rust" />
          {state.error}
        </p>
      )}
      <label htmlFor="email" className="caps-label text-forest">
        Email
      </label>
      <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className={INPUT} />
      <label htmlFor="password" className="caps-label mt-6 block text-forest">
        Password
      </label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className={INPUT} />
      <Button type="submit" disabled={pending} className="mt-8">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
