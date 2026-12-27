import Image from "next/image";
import Link from "next/link";

/** The brand's horizontal logo, linked home. 24px tall is its minimum size. */
export function Logo() {
  return (
    <Link href="/" className="inline-flex min-h-12 shrink-0 items-center">
      <Image
        src="/brand/logo-horizontal.svg"
        alt="ShareParty"
        width={1061}
        height={172}
        loading="eager"
        className="h-6 w-auto md:h-8"
      />
    </Link>
  );
}
