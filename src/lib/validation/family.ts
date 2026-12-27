// What a family types when logging a toy. Names are shown publicly once
// approved, so only letters (any script: Sinhala, Tamil, Latin...), spaces
// and name punctuation are allowed. No digits or @, so contact details
// can't be slipped in.
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;

export const FIRST_NAME_MAX = 30;
export const TOWN_MAX = 40;

/** Trims and collapses spaces, so "  Amaya   K " -> "Amaya K". */
function tidy(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** A valid first name, or null. */
export function parseFirstName(raw: string): string | null {
  const name = tidy(raw);
  return name.length >= 1 && name.length <= FIRST_NAME_MAX && NAME.test(name) ? name : null;
}

/** Town is optional: "" means none, null means it was typed but isn't valid. */
export function parseTown(raw: string): string | "" | null {
  const town = tidy(raw);
  if (town === "") return "";
  return town.length <= TOWN_MAX && NAME.test(town) ? town : null;
}
