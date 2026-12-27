import Link from "next/link";

import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line py-8">
      <Container className="flex flex-wrap items-center justify-between gap-x-6">
        <p className="text-small text-moss">Every toy has a story.</p>
        <Link
          href="/privacy"
          className="inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
        >
          Privacy
        </Link>
      </Container>
    </footer>
  );
}
