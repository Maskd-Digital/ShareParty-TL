import Link from "next/link";

import { Settle } from "@/components/motion/settle";
import { ToyBlocks } from "@/components/motion/toy-blocks";
import { ArchedImage } from "@/components/passport/arched-image";
import { ToyChip } from "@/components/passport/toy-chip";
import { ButtonLink } from "@/components/ui/button";
import { ArrowDownIcon } from "@/components/ui/icons";
import type { ToyPassport } from "@/lib/data/toys";

type ToyHeroProps = {
  code: string;
  toy: ToyPassport;
};

/** Arched toy picture beside the name, story and the one primary action. */
export function ToyHero({ code, toy }: ToyHeroProps) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
      <Settle className="mx-auto w-full max-w-80 md:max-w-104">
        <ArchedImage image={toy.image} fallbackLabel={`Picture of ${toy.name} coming soon`} />
      </Settle>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <ToyBlocks />
          <ToyChip kind={toy.kind} pieces={toy.pieces} ageMin={toy.ageMin} />
          <span className="caps-label text-moss">{toy.idPrefix}</span>
        </div>

        <h1 className="mt-4 font-display text-display text-forest">{toy.name}</h1>
        <p className="mt-4 max-w-[65ch]">{toy.story}</p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <ButtonLink href={`/toy/${code}/log`} arrow>
            Log this toy
          </ButtonLink>

          {/* Jumps to the journey section; hidden until a family has logged it. */}
          {toy.owners.length > 0 && (
            <Link
              href="#journey"
              className="group inline-flex min-h-12 items-center justify-center gap-2 font-bold text-forest underline underline-offset-4"
            >
              Hear who played before you
              <ArrowDownIcon className="size-5 transition-transform duration-150 ease-out group-hover:translate-y-0.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
