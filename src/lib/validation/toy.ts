// The code in a toy's QR link: short, lowercase letters and digits.
const TOY_CODE = /^[a-z0-9]{4,16}$/;

// Path of a toy page, e.g. /toy/k7m2xq
const TOY_PATH = /^\/toy\/([^/]+)\/?$/;

/** Checks a QR link code before it is used in a lookup. */
export function isToyCode(value: string): boolean {
  return TOY_CODE.test(value);
}

/**
 * Reads a scanned QR value and returns the toy code, but only for a toy page
 * on this site. Anything else (other sites, plain text) returns null, so a
 * planted QR code can't send families elsewhere.
 */
export function parseToyLink(scanned: string, siteHost: string): string | null {
  let url: URL;
  try {
    url = new URL(scanned);
  } catch {
    return null; // not a link at all
  }

  if (url.host !== siteHost) return null;

  const code = TOY_PATH.exec(url.pathname)?.[1];
  return code && isToyCode(code) ? code : null;
}
