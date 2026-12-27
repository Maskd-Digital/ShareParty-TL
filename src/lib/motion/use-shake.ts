"use client";

import type { RefObject } from "react";

import { gsap, MOTION, useGSAP } from "./gsap";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * A small, calm shake on `target` each time `trigger` changes to a new
 * truthy value (e.g. the state a server action returns with an error).
 */
export function useShake(target: RefObject<HTMLElement | null>, trigger: unknown) {
  const reduced = useReducedMotion();

  // Plain check, not gsap.matchMedia: this context reverts on every trigger.
  useGSAP(
    () => {
      if (!trigger || !target.current || reduced) return;
      gsap.to(target.current, { keyframes: { x: [0, -4, 4, -2, 2, 0] }, duration: MOTION.shake, ease: "none" });
    },
    { dependencies: [trigger], revertOnUpdate: true },
  );
}
