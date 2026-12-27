"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { DrawLine, PUZZLE, SPARKLE } from "@/components/motion/doodles";
import { forgetToyId } from "@/components/passport/toy-id-field";
import { ButtonLink } from "@/components/ui/button";
import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { FAMILY_GOAL } from "@/lib/passport";

type LogDoneProps = {
  code: string;
  place: number;
};

/** "You're family 4 of 10": the family's piece clicks into the toy's story. */
export function LogDone({ code, place }: LogDoneProps) {
  const root = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    forgetToyId(); // logged: the ID isn't needed in this tab any more
    headingRef.current?.focus();
  }, []);

  // The success moment: the piece draws, fills, gets its number, then sparkles.
  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        gsap
          .timeline()
          .set("[data-draw]", { autoAlpha: 1 })
          .to("[data-draw]", { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" })
          .to("[data-fill]", { autoAlpha: 1, duration: MOTION.base, ease: MOTION.ease }, "-=0.2")
          .fromTo("[data-place]", { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: MOTION.entrance, ease: MOTION.ease })
          .set("[data-spark]", { autoAlpha: 1 })
          .to("[data-spark]", { strokeDashoffset: 0, duration: 0.4, ease: "power1.out", stagger: 0.15 });
      });
    },
    { scope: root },
  );

  const ofGoal = place <= FAMILY_GOAL ? ` of ${FAMILY_GOAL}` : "";

  return (
    <div ref={root} className="rounded-panel border border-line bg-white p-6 text-center sm:p-8">
      <svg
        viewBox="0 0 120 100"
        aria-hidden="true"
        className="mx-auto w-40 stroke-forest/70"
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform="translate(24 4) scale(1.85)">
          <path data-fill data-motion-start="hidden" d={PUZZLE} className="fill-lilac stroke-none" />
          <DrawLine d={PUZZLE} />
        </g>
        <text
          data-place
          x="62"
          y="64"
          textAnchor="middle"
          fontSize="26"
          className="fill-forest stroke-none font-display"
        >
          {place}
        </text>
        {[
          [4, 10, 0.5],
          [92, 2, 0.4],
          [96, 62, 0.35],
        ].map(([x, y, s]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
            <path data-spark data-motion-start="undrawn" pathLength={1} d={SPARKLE} className="stroke-mustard" strokeWidth={3.5} />
          </g>
        ))}
      </svg>

      <p className="caps-label mt-6 text-moss">Step 1 of 3 done</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-title text-forest">
        You&rsquo;re family {place}
        {ofGoal}.
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch]">
        Your name goes on the toy&rsquo;s page once our team has checked it. Next, leave a
        message for the family who gets it after you.
      </p>

      <div className="mt-8 flex flex-col items-center gap-4">
        <ButtonLink href={`/toy/${code}/message`} arrow>
          Leave a message
        </ButtonLink>
        <Link
          href={`/toy/${code}`}
          className="inline-flex min-h-12 items-center text-small font-bold text-forest underline underline-offset-4"
        >
          Back to the toy page
        </Link>
      </div>
    </div>
  );
}
