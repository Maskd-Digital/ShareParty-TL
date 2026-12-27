"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

type RollInProps = {
  className?: string;
  children: React.ReactNode;
};

/**
 * Children marked data-roll roll in like toy wheels, one after another,
 * the first time the group scrolls into view.
 */
export function RollIn({ className, children }: RollInProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        gsap.fromTo(
          "[data-roll]",
          { x: -16, rotation: -180, autoAlpha: 0 },
          {
            x: 0,
            rotation: 0,
            autoAlpha: 1,
            duration: MOTION.entrance,
            ease: MOTION.ease,
            stagger: MOTION.stagger * 2,
            scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
