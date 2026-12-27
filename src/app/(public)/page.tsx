import Link from "next/link";

import { Settle } from "@/components/motion/settle";
import { ToyBlocks } from "@/components/motion/toy-blocks";
import { HowItWorks } from "@/components/passport/how-it-works";
import { Container } from "@/components/ui/container";
import { Note } from "@/components/ui/note";
import { Section } from "@/components/ui/section";

import { ToyIdForm } from "./toy-id-form";

// Landing page for anyone who arrives without scanning: the web address on
// the lid, a shared link or a return visit. The Toy ID box is the main action.
export default function HomePage() {
  return (
    <Container className="flex flex-col gap-12 md:gap-16">
      <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
        {/* Brand line */}
        <div className="md:pt-8">
          <p className="caps-label flex items-center gap-2 text-moss">
            <ToyBlocks />
            ShareParty toy passport
          </p>
          <h1 className="mt-3 font-display text-display text-forest">Play It Forward.</h1>
          <p className="mt-4 max-w-[65ch]">
            Every ShareParty toy travels from family to family and keeps a record of
            who loved it. Log your toy, leave a message for the next family, then pass
            it on.
          </p>
        </div>

        {/* Raised card: the one place to act on this page. */}
        <Settle className="rounded-panel border border-line bg-white p-6 sm:p-8">
          <Section id="log" title="Log your toy">
            <ToyIdForm />

            <div className="mt-6">
              <Note title="Can't find your ID?">
                Look for the TOY ID box on the sticker inside the lid, next to the QR
                code. If the sticker is missing or hard to read, scan the QR code with
                your phone&rsquo;s camera instead.
              </Note>
            </div>
          </Section>
        </Settle>
      </div>

      <HowItWorks />

      <PrivacyNote />
    </Container>
  );
}

// Short, plain note; the full detail lives on /privacy.
function PrivacyNote() {
  return (
    <section aria-labelledby="privacy-title" className="border-t border-line pt-8">
      <h2 id="privacy-title" className="caps-label text-moss">
        Your privacy
      </h2>
      <p className="mt-2 max-w-[65ch] text-small">
        We ask only for a first name and town, never an address or phone number. Our
        team checks every message before anyone else can read it.
      </p>
      <Link
        href="/privacy"
        className="inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
      >
        See what we collect and why
      </Link>
    </section>
  );
}
