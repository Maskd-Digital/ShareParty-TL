"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { DrawLine, SPARKLE } from "@/components/motion/doodles";
import { DrawIn } from "@/components/motion/draw-in";
import { MessageCard } from "@/components/passport/message-card";
import { ButtonLink } from "@/components/ui/button";
import type { MessageContent } from "@/lib/data/toys";

type MessageSentProps = {
  code: string;
  firstName: string;
  town: string | null;
  content: MessageContent;
};

/** Thanks, a preview of the message waiting for review, then on to pass it on. */
export function MessageSent({ code, firstName, town, content }: MessageSentProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  const month = new Date().toISOString().slice(0, 7);

  return (
    <div className="rounded-panel border border-line bg-white p-6 text-center sm:p-8">
      {/* The success moment: a sealed envelope with a check, and two sparkles. */}
      <DrawIn className="mx-auto w-36">
        <svg viewBox="0 0 120 84" className="w-full stroke-forest/70" fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          <path data-fill data-motion-start="hidden" d="M20 24h72v48H20z" className="fill-lilac stroke-none" />
          <DrawLine d="M24 24h64a4 4 0 0 1 4 4v40a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V28a4 4 0 0 1 4-4z" />
          <DrawLine d="M21 26l35 26 35-26" />
          <circle data-fill data-motion-start="hidden" cx="92" cy="66" r="12" className="fill-mustard stroke-forest/70" />
          <DrawLine d="M86 66l4 4 8-9" className="stroke-forest" strokeWidth={2} />
          {[
            [2, 4, 0.45],
            [96, 2, 0.35],
          ].map(([x, y, s]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
              <path data-spark data-motion-start="undrawn" pathLength={1} d={SPARKLE} className="stroke-mustard" strokeWidth={3.5} />
            </g>
          ))}
        </svg>
      </DrawIn>

      <p className="caps-label mt-6 text-moss">Step 2 of 3 done</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-title text-forest">
        Thanks, {firstName}.
      </h2>
      <p className="mx-auto mt-4 max-w-[40ch]">
        Your message is saved, but it won&rsquo;t show on the toy&rsquo;s page yet. Our team checks it
        first, then the next family can {content.kind === "voice" ? "hear" : "read"} it there.
      </p>

      <div className="mt-6 text-left">
        <MessageCard message={{ id: "preview", firstName, town, month, ...content }} pending />
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <ButtonLink href={`/toy/${code}/pass-on`} arrow>
          Pass it on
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
