"use server";

import { redirect } from "next/navigation";

import { findToyCodeById } from "@/lib/data/toys";
import { takeAttempt } from "@/lib/security/rate-limit";
import { TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS, visitorKey } from "@/lib/security/visitor";
import { parseToyId } from "@/lib/validation/toy-id";

export type ToyIdState = {
  error?: string;
  value: string; // kept so the family doesn't retype after an error
};

/** Checks a Toy ID typed on the landing page, then opens that toy's log step. */
export async function openLogStep(_prev: ToyIdState, formData: FormData): Promise<ToyIdState> {
  const raw = formData.get("toyId");
  const value = typeof raw === "string" ? raw.slice(0, 32) : "";

  const toyId = parseToyId(value);
  if (!toyId) {
    return { value, error: "That doesn't look like a Toy ID. It has four parts, like SP-JIG-016-001." };
  }

  // Count every well-formed try, found or not.
  if (!takeAttempt(`toy-id:${await visitorKey()}`, TOY_ID_ATTEMPTS, TOY_ID_WINDOW_MS)) {
    return { value, error: "Too many tries. Wait 10 minutes, then try again." };
  }

  // Same reply for every unknown ID, so it says nothing about other toys.
  const code = await findToyCodeById(toyId);
  if (!code) {
    return { value, error: "We couldn't find that ID. Check the sticker inside the lid." };
  }

  redirect(`/toy/${code}/log`);
}
