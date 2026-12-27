"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

type DrawInProps = {
  className?: string;
  children: React.ReactNode; // an <svg> using DrawLine (data-draw) and data-fill / data-spark parts
};

/**
 * Draws a doodle once when it appears: lines, then fills, then any sparkles.
 * Already drawn with reduced motion.
 */
export function DrawIn({ className, children }: DrawInProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        gsap
          .timeline()
          .set("[data-draw]", { autoAlpha: 1 })
          .to("[data-draw]", { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut", stagger: 0.12 })
          .to("[data-fill]", { autoAlpha: 1, duration: MOTION.base, ease: MOTION.ease }, "-=0.2")
          .set("[data-spark]", { autoAlpha: 1 })
          .to("[data-spark]", { strokeDashoffset: 0, duration: 0.4, ease: "power1.out", stagger: 0.15 });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className={className}>
      {children}
    </div>
  );
}
