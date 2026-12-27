import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/ui/container";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { getToyPassport } from "@/lib/data/toys";

import { LOG_INTRO_COOKIE } from "./intro-cookie";
import { LogFlow } from "./log-flow";

// Step 1 of 3: log the toy with the Toy ID from its sticker.
export default function LogPage({ params }: PageProps<"/toy/[code]/log">) {
  return (
    <Container size="family">
      <Suspense fallback={<div className="h-96 rounded-panel bg-forest/8" aria-busy="true" aria-label="Loading" />}>
        <LogContent params={params} />
      </Suspense>
    </Container>
  );
}

async function LogContent({ params }: { params: Promise<{ code: string }> }) {
  const [{ code }, cookieStore] = await Promise.all([params, cookies()]);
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

      <p className="caps-label mt-4 text-moss">Step 1 of 3</p>
      <h1 className="mt-2 font-display text-title text-forest">Log {toy.name}</h1>
      <p className="mt-4">
        Type the ID printed on the sticker inside the lid, then add your family&rsquo;s first
        name.
      </p>

      <div className="mt-8">
        <LogFlow
          code={code}
          nextPlace={toy.owners.length + 1}
          showIntro={!cookieStore.has(LOG_INTRO_COOKIE)}
        />
      </div>
    </>
  );
}
