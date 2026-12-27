"use client";

import { useRef } from "react";

import { PassOnArt, playPassOn } from "@/components/motion/pass-on-art";
import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

/** The page's one moment: the houses draw, then the toy is carried across. */
export function PassOnDoodle() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      gsap.matchMedia().add(FULL_MOTION, () => {
        const tl = gsap
          .timeline({ delay: 0.2 })
          .set("[data-draw]", { autoAlpha: 1 })
          .to("[data-draw]", { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut", stagger: 0.1 })
          .to("[data-fill]", { autoAlpha: 1, duration: MOTION.base, ease: MOTION.ease }, "-=0.2");
        playPassOn(tl, el);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="mx-auto aspect-8/5 w-full max-w-72">
      <PassOnArt fromFill="fill-white" />
    </div>
  );
}
