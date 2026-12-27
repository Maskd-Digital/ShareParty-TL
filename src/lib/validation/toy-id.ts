// Toy ID as printed on the lid sticker: SP-JIG-016-001
// (brand, product line, piece count, unit number).
const TOY_ID = /^SP-[A-Z]{3}-\d{3}-\d{3}$/;

// Where the hyphens go once the ID is typed without them.
const GROUPS = [2, 3, 3, 3];

/**
 * Tidies what a family types or pastes: uppercase, hyphens in the right
 * places, extra characters dropped. "sp jig016 001" -> "SP-JIG-016-001"
 */
export function formatToyId(raw: string): string {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11);

  const parts: string[] = [];
  let i = 0;
  for (const size of GROUPS) {
    if (i >= chars.length) break;
    parts.push(chars.slice(i, i + size));
    i += size;
  }
  return parts.join("-");
}

/** Returns the formatted Toy ID if it has the sticker's shape, else null. */
export function parseToyId(raw: string): string | null {
  const id = formatToyId(raw);
  return TOY_ID.test(id) ? id : null;
}
