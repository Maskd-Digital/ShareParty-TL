import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RollIn } from "@/components/motion/roll-in";
import { ProgressMarks } from "@/components/passport/progress-marks";
import { ReviewNote } from "@/components/passport/review-note";
import { Container } from "@/components/ui/container";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { FAMILY_GOAL, getToyPassport, type ToyPassport } from "@/lib/data/toys";

import { PassOnDoodle } from "./pass-on-doodle";
import { ShareToyLink } from "./share-toy-link";

// Step 3 of 3: hand the toy to the next family. Nothing is saved here; the
// next family's log is what moves the journey on.
export default function PassOnPage({ params }: PageProps<"/toy/[code]/pass-on">) {
  return (
    <Container size="family">
      <Suspense fallback={<div className="h-96 rounded-panel bg-forest/8" aria-busy="true" aria-label="Loading" />}>
        <PassOnContent params={params} />
      </Suspense>
    </Container>
  );
}

async function PassOnContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const toy = await getToyPassport(code);
  if (!toy) notFound();

  return (
    <>
      <Link
        href={`/toy/${code}`}
        className="inline-flex min-h-12 items-center gap-2 text-small font-bold text-forest"
      >
        <ArrowLeftIcon />
        Back to the toy page
      </Link>

      <p className="caps-label mt-4 text-moss">Step 3 of 3</p>
      <h1 className="mt-2 font-display text-title text-forest">Pass {toy.name} on</h1>

      {/* Confirmation panel: Lilac with Forest text, as the guide asks. */}
      <section aria-labelledby="ready-title" className="mt-8 rounded-panel bg-lilac p-6 text-center sm:p-8">
        <PassOnDoodle />
        <h2 id="ready-title" className="mt-4 font-display text-section text-forest">
          Ready for its next family
        </h2>
        <p className="mx-auto mt-2 max-w-[40ch] text-forest">
          When they get it, they scan the QR code on the lid and type the Toy ID to add their
          name.
        </p>
      </section>

      <section aria-labelledby="steps-title" className="mt-12">
        <h2 id="steps-title" className="font-display text-section text-forest">
          Three things to do
        </h2>
        <RollIn className="mt-6">
          <ol className="flex flex-col gap-6">
            {steps(toy).map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  data-roll
                  data-motion-start="hidden"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mustard font-bold text-ink"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-forest">{step.title}</h3>
                  <p className="mt-1 text-small text-moss">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </RollIn>
      </section>

      <section aria-labelledby="journey-title" className="mt-12">
        <h2 id="journey-title" className="font-display text-section text-forest">
          Its journey so far
        </h2>
        <p className="mt-2 text-small text-moss">Our goal: every toy loved by {FAMILY_GOAL} families.</p>
        <div className="mt-4">
          <ProgressMarks count={toy.owners.length} goal={FAMILY_GOAL} />
        </div>
        <div className="mt-4">
          <ReviewNote />
        </div>
      </section>

      <div className="mt-12 flex flex-col gap-4">
        <ShareToyLink code={code} toyName={toy.name} />
        <Link
          href={`/toy/${code}#journey`}
          className="inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
        >
          Back to the journey
        </Link>
      </div>
    </>
  );
}

/** The guide's three steps, with the toy's own piece count in the first. */
function steps(toy: ToyPassport) {
  const parts = toy.kind === "cubes" ? "cubes" : "pieces";

  return [
    {
      title: "Close the lid",
      text: `Count the ${toy.pieces} ${parts} back in first, so the next family has them all.`,
    },
    { title: "Hand it to the next family", text: "A friend, a neighbour or a cousin: anyone who will love it." },
    { title: "They scan and log the Toy ID", text: "Their name joins yours on the toy's list." },
  ];
}
