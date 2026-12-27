"use client";

import { useRef } from "react";

import { FULL_MOTION, gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

import { Doodle, type DoodleFill, type DoodleKind } from "./doodles";

type Placement = {
  kind: DoodleKind;
  fill?: DoodleFill;
  top: string; // % of the page height
  side: "left" | "right";
  inset: string; // distance from the edge; negative peeks in from off-screen
  size: number; // px
  rotate: number; // deg, the doodle's resting tilt
  wideOnly?: boolean; // only from 1200px, where the side margins are free
};

// Wide screens: doodles live in the side margins, clear of the content.
// Phones and tablets: a few peek in from the edges so text stays clear.
const DOODLES: Placement[] = [
  { kind: "puzzle", fill: "mustard", top: "3%", side: "left", inset: "2%", size: 72, rotate: -12, wideOnly: true },
  { kind: "squiggle", top: "20%", side: "left", inset: "3%", size: 64, rotate: 8, wideOnly: true },
  { kind: "dice", fill: "lilac", top: "38%", side: "left", inset: "2%", size: 56, rotate: 10, wideOnly: true },
  { kind: "sparkle", fill: "salmon", top: "57%", side: "left", inset: "5%", size: 36, rotate: 0, wideOnly: true },
  { kind: "smile", top: "74%", side: "left", inset: "2%", size: 56, rotate: -6, wideOnly: true },
  { kind: "puzzle", fill: "lilac", top: "90%", side: "left", inset: "4%", size: 48, rotate: 32, wideOnly: true },
  { kind: "sparkle", fill: "mustard", top: "2%", side: "right", inset: "7%", size: 32, rotate: 12, wideOnly: true },
  { kind: "ruler", fill: "lilac", top: "12%", side: "right", inset: "2%", size: 80, rotate: 18, wideOnly: true },
  { kind: "puzzle", fill: "salmon", top: "31%", side: "right", inset: "3%", size: 64, rotate: 24, wideOnly: true },
  { kind: "smile", top: "50%", side: "right", inset: "5%", size: 48, rotate: -10, wideOnly: true },
  { kind: "dice", fill: "mustard", top: "68%", side: "right", inset: "2%", size: 60, rotate: -14, wideOnly: true },
  { kind: "squiggle", top: "86%", side: "right", inset: "4%", size: 64, rotate: -6, wideOnly: true },

  { kind: "puzzle", fill: "mustard", top: "1%", side: "right", inset: "-28px", size: 64, rotate: -18 },
  { kind: "dice", fill: "lilac", top: "28%", side: "left", inset: "-30px", size: 56, rotate: 14 },
  { kind: "sparkle", fill: "salmon", top: "55%", side: "right", inset: "-18px", size: 40, rotate: 0 },
  { kind: "puzzle", fill: "lilac", top: "80%", side: "left", inset: "-26px", size: 56, rotate: 28 },
];

/**
 * Playful doodles behind the family pages. Each one draws itself once,
 * then drifts very slowly. Not tied to scroll (no parallax), and fully
 * still, already drawn, with reduced motion.
 */
export function DoodleBackground() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION, () => {
        // Only animate what is actually displayed at this screen width.
        const doodles = gsap.utils
          .toArray<HTMLElement>("[data-doodle]")
          .filter((el) => el.offsetParent !== null);

        doodles.forEach((doodle, i) => {
          const delay = i * MOTION.stagger * 2;

          const lines = doodle.querySelectorAll("[data-draw]");

          gsap
            .timeline({ delay })
            .set(lines, { autoAlpha: 1 })
            .to(lines, {
              strokeDashoffset: 0,
              duration: MOTION.draw,
              ease: "power1.inOut",
              stagger: MOTION.stagger,
            })
            .to(doodle.querySelectorAll("[data-fill]"), { autoAlpha: 1, duration: MOTION.entrance, ease: MOTION.ease });

          // A slow drift, each doodle on its own rhythm so they never move in step.
          gsap.to(doodle, {
            y: gsap.utils.random(-8, 8),
            rotation: gsap.utils.random(-5, 5),
            duration: gsap.utils.random(MOTION.driftMin, MOTION.driftMax),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay,
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {DOODLES.map((d, i) => (
        <div
          key={i}
          data-doodle
          className={`absolute ${d.wideOnly ? "hidden lg:block" : "lg:hidden"}`}
          style={{ top: d.top, [d.side]: d.inset, width: d.size, height: d.size }}
        >
          <div className="size-full" style={{ transform: `rotate(${d.rotate}deg)` }}>
            <Doodle kind={d.kind} fill={d.fill} />
          </div>
        </div>
      ))}
    </div>
  );
}
