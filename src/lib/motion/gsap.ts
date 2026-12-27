import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register once; every motion component imports gsap from here.
gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Motion tokens. The design guide asks for calm, eased motion: 150–200 ms
 * for state changes, one gentle entrance per page, no bounce or overshoot.
 * Screens use these names, never their own numbers.
 */
export const MOTION = {
  ease: "power2.out", // ease-out, never overshoots
  base: 0.2, // state changes
  entrance: 0.4, // the one entrance per page
  stagger: 0.06,
  shake: 0.3, // errors: short and calm
  draw: 0.9, // a background doodle drawing itself
  driftMin: 5, // background doodles drift slowly, 5–8 s each way
  driftMax: 8,
  scene: 4.5, // one intro-story scene, including its pause to read
} as const;

/** Runs only when the visitor has not asked for reduced motion. */
export const FULL_MOTION = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
