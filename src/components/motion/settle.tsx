"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

type SettleProps = {
  className?: string;
  children: React.ReactNode;
};

/**
 * The page's one entrance: the block starts a little tilted (set in CSS, so
 * it is never hidden while the page loads) and settles flat, like a toy put
 * down on the table.
 */
export function Settle({ className, children }: SettleProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        gsap.to(root.current, { y: 0, rotation: 0, duration: MOTION.entrance, ease: MOTION.ease });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-motion-start="tilted" className={className}>
      {children}
    </div>
  );
}
