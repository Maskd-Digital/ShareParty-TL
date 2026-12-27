"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

type ProgressMarksProps = {
  count: number;
  goal: number;
};

/** Ruler ticks, one per family: filled for logged, outlined for open. */
export function ProgressMarks({ count, goal }: ProgressMarksProps) {
  const filled = Math.min(count, goal);
  const root = useRef<HTMLDivElement>(null);

  // Logged ticks fill left to right, like blocks pushed into a row.
  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        gsap.to("[data-fill]", {
          scaleX: 1,
          duration: MOTION.base,
          ease: MOTION.ease,
          stagger: MOTION.stagger,
          scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* The caption carries the meaning; the ticks are decoration. */}
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: goal }, (_, i) => (
          <span
            key={i}
            className="relative h-3 flex-1 overflow-hidden rounded-[2px] border-[1.5px] border-forest"
          >
            {i < filled && (
              <span data-fill data-motion-start="empty" className="absolute inset-0 origin-left bg-forest" />
            )}
          </span>
        ))}
      </div>
      <p className="mt-2 text-small font-bold text-forest">
        {filled} of {goal} families so far
      </p>
    </div>
  );
}
