import { Container } from "@/components/ui/container";

import { Logo } from "./logo";

/** Logo left, brand line right, hairline rule below. */
export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <Container className="flex h-16 items-center justify-between md:h-20">
        <Logo />
        <p className="text-small font-bold text-forest">Play It Forward.</p>
      </Container>
    </header>
  );
}
