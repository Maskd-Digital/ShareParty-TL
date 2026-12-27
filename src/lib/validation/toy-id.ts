// Toy ID as printed on the lid sticker: the unit's own unique ID, six letters
// and digits without the look-alikes 0, 1, I, L and O. It is not the SKU
// (SP-JIG-016-001), which every unit of a product shares.
const TOY_ID_LENGTH = 6;
const TOY_ID = /^[2-9A-HJKMNP-Z]{6}$/;

/** A made-up ID for hints and drawings; it belongs to no toy. */
export const EXAMPLE_TOY_ID = "K7M4XP";

export const TOY_ID_FORMAT_ERROR = `That doesn't look like a Toy ID. It has six letters and numbers, like ${EXAMPLE_TOY_ID}.`;

/**
 * Tidies what a family types or pastes: uppercase, extra characters dropped.
 * "k7m 4xp" -> "K7M4XP"
 */
export function formatToyId(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, TOY_ID_LENGTH);
}

/** Returns the formatted Toy ID if it has the sticker's shape, else null. */
export function parseToyId(raw: string): string | null {
  const id = formatToyId(raw);
  return TOY_ID.test(id) ? id : null;
}
