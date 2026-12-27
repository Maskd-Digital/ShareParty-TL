"use client";

import { useActionState, useState } from "react";

import { rememberToyId, ToyIdField } from "@/components/passport/toy-id-field";
import { Button } from "@/components/ui/button";

import { openLogStep, type ToyIdState } from "./actions";

const initialState: ToyIdState = { value: "" };

/** The TOY ID box on the landing page: checks the ID, then opens the log step. */
export function ToyIdForm() {
  const [state, formAction, pending] = useActionState(openLogStep, initialState);
  const [toyId, setToyId] = useState(state.value);

  const error = pending ? undefined : state.error;

  return (
    // The ID is remembered so the log form can fill it in after the redirect.
    <form action={formAction} onSubmit={() => rememberToyId(toyId)} noValidate>
      <ToyIdField value={toyId} onChange={setToyId} error={error} errorKey={state} />

      <Button type="submit" disabled={pending} className="mt-6">
        {pending ? "Checking…" : "Log this toy"}
      </Button>
    </form>
  );
}
