import Link from "next/link";

import { ArrowRightIcon } from "./icons";

type Variant = "primary" | "secondary";

const base =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sp px-6 font-bold " +
  "transition-colors duration-150 ease-out disabled:cursor-wait sm:w-auto";

const variants: Record<Variant, string> = {
  // One primary per screen.
  primary: "bg-forest text-paper hover:bg-forest-hover",
  secondary: "border-[1.5px] border-forest text-forest hover:bg-forest/8",
};

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  arrow?: boolean;
  children: React.ReactNode;
};

/** A link styled as a button: full width on phones. */
export function ButtonLink({ href, variant = "primary", arrow = false, children }: ButtonLinkProps) {
  return (
    <Link href={href} className={`${base} ${variants[variant]}`}>
      {children}
      {arrow && <ArrowRightIcon />}
    </Link>
  );
}

type ButtonProps = React.ComponentProps<"button"> & { variant?: Variant };

/** A real <button> with the same look, for actions on the page. */
export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
