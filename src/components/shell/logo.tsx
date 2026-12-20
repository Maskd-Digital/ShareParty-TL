import Link from "next/link";

/**
 * TEMPORARY: the brand guide requires the real logo file (horizontal lockup).
 * Swap this wordmark for <Image src="/brand/logo-horizontal.svg"> once the
 * brand pack is in public/brand.
 */
export function Logo() {
  return (
    <Link href="/" className="font-display text-section text-ink">
      ShareParty
    </Link>
  );
}
