import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/ui/container";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { getPassHolder } from "@/lib/data/messages";
import { getToyPassport } from "@/lib/data/toys";
import { readMessagePass } from "@/lib/security/message-pass";

import { MessageDoodle } from "./message-doodle";
import { MessageForm } from "./message-form";

// Step 2 of 3: a voice or written message for the next family, held for staff review.
export default function MessagePage({ params }: PageProps<"/toy/[code]/message">) {
  return (
    <Container size="family">
      <Suspense fallback={<div className="h-96 rounded-panel bg-forest/8" aria-busy="true" aria-label="Loading" />}>
        <MessageContent params={params} />
      </Suspense>
    </Container>
  );
}

async function MessageContent({ params }: { params: Promise<{ code: string }> }) {
  const [{ code }, pass] = await Promise.all([params, readMessagePass()]);
  const [toy, holder] = await Promise.all([
    getToyPassport(code),
    pass ? getPassHolder(code, pass.logId, pass.tokenHash) : null,
  ]);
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

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="caps-label text-moss">Step 2 of 3</p>
          <h1 className="mt-2 font-display text-title text-forest">Leave a message for the next family</h1>
        </div>
        <MessageDoodle className="w-20 shrink-0" />
      </div>
      <p className="mt-4">
        {toy.name} carries every family&rsquo;s words to the next one. Say it out loud or write
        it down: what you loved, or a tip for the tricky part.
      </p>

      <div className="mt-8">
        <MessageForm code={code} holder={holder} />
      </div>
    </>
  );
}
