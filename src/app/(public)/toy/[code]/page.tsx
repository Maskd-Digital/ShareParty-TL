import { notFound } from "next/navigation";
import { Suspense } from "react";

import { HowItWorks } from "@/components/passport/how-it-works";
import { MessageCard } from "@/components/passport/message-card";
import { OwnershipList } from "@/components/passport/ownership-list";
import { ProgressMarks } from "@/components/passport/progress-marks";
import { ReviewNote } from "@/components/passport/review-note";
import { ScanSection } from "@/components/passport/scan-section";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { FAMILY_GOAL, getToyPassport } from "@/lib/data/toys";

import { ToyHero } from "./toy-hero";

// The public toy page that the lid's QR code opens.
export default function ToyPage({ params }: PageProps<"/toy/[code]">) {
  return (
    <Container className="flex flex-col gap-12 md:gap-16">
      {/* The code is only known per request, so the toy streams in. */}
      <Suspense fallback={<ToyPageSkeleton />}>
        <ToyContent params={params} />
      </Suspense>

      {/* Same scan block as the landing page; secondary here, the toy is already open. */}
      <ScanSection
        title="Have another ShareParty toy?"
        intro="Scan the QR code on its lid to see where it has been."
        buttonLabel="Scan another toy"
        variant="secondary"
      />

      <HowItWorks />
    </Container>
  );
}

async function ToyContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const toy = await getToyPassport(code);
  if (!toy) notFound();

  const hasOwners = toy.owners.length > 0;
  const latestMessages = toy.messages.slice(0, 2);

  return (
    <>
      <ToyHero code={code} toy={toy} />

      <Section
        id="journey"
        title="Who played before you"
        intro={
          hasOwners
            ? "Each family adds their name, then plays it forward."
            : "No families yet. Yours could be the first name on the lid."
        }
      >
        <ProgressMarks count={toy.owners.length} goal={FAMILY_GOAL} />
        <div className="mt-4">
          <ReviewNote />
        </div>

        <div className="mt-6">
          <OwnershipList owners={toy.owners} goal={FAMILY_GOAL} />
        </div>

        {latestMessages.length > 0 && (
          <div className="mt-12">
            <h3 className="caps-label text-moss">Latest messages</h3>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {latestMessages.map((message) => (
                <li key={message.id}>
                  <MessageCard message={message} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>
    </>
  );
}

// Quiet blocks in 8% Forest while the toy loads.
function ToyPageSkeleton() {
  const block = "rounded-sp bg-forest/8";

  return (
    <div aria-busy="true" aria-label="Loading the toy" className="grid gap-8 md:grid-cols-2 md:gap-12">
      <div className="mx-auto aspect-4/5 w-full max-w-80 rounded-t-[50%_40%] rounded-b-panel bg-forest/8 md:max-w-104" />
      <div className="flex flex-col justify-center gap-4">
        <div className={`h-8 w-40 ${block}`} />
        <div className={`h-10 w-3/4 ${block}`} />
        <div className={`h-20 w-full ${block}`} />
        <div className={`h-12 w-48 ${block}`} />
      </div>
    </div>
  );
}
