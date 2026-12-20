import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { isToyCode } from "@/lib/validation/toy";

import { SAMPLE_TOYS } from "./sample-toys";

/** Every toy aims to be loved by this many families (from the lid). */
export const FAMILY_GOAL = 10;

/** A family that logged the toy. First name only, never contact details. */
export type Owner = {
  firstName: string;
  town: string;
  month: string; // YYYY-MM
};

/** An approved written message. Pending messages never reach public pages. */
export type Message = Owner & {
  id: string;
  text: string;
};

/** Public view of one toy unit, as shown on the toy page. */
export type ToyPassport = {
  name: string;
  kind: "jigsaw" | "cubes";
  pieces: number;
  ageMin: number;
  idPrefix: string; // e.g. SP-JIG-016; the full Toy ID stays private
  story: string;
  image?: { src: string; alt: string };
  owners: Owner[]; // oldest first
  messages: Message[]; // newest first
};

/** Looks up a toy by the code in its QR link. Returns null if unknown. */
export async function getToyPassport(code: string): Promise<ToyPassport | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`toy-${code}`);

  if (!isToyCode(code)) return null;

  // Sample data until the Supabase tables exist.
  return SAMPLE_TOYS[code] ?? null;
}
