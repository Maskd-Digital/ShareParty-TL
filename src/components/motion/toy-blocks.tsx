"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

/**
 * A small stacking toy (base, block, ball) that builds itself once when the
 * page opens. Decorative: the text beside it carries the meaning.
 */
export function ToyBlocks({ className = "size-6" }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        // Bottom piece first, so the toy stacks up like it would in a hand.
        gsap.fromTo(
          "[data-block]",
          { y: -8, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: MOTION.entrance, ease: MOTION.ease, stagger: MOTION.stagger * 2 },
        );
      });
    },
    { scope: root },
  );

  return (
    <svg ref={root} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect data-block data-motion-start="hidden" x="3" y="16" width="18" height="5" rx="1.5" className="fill-forest" />
      <rect data-block data-motion-start="hidden" x="7" y="10" width="10" height="6" rx="1.5" className="fill-mustard" />
      <circle data-block data-motion-start="hidden" cx="12" cy="6.5" r="3.5" className="fill-salmon" />
    </svg>
  );
}
