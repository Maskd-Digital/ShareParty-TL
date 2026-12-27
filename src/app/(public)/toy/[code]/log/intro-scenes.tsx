"use client";

import { DrawLine, SPARKLE } from "@/components/motion/doodles";
import type { StoryScene } from "@/components/motion/intro-story";
import { PassOnArt, playPassOn } from "@/components/motion/pass-on-art";
import { MOTION } from "@/lib/motion/gsap";
import { EXAMPLE_TOY_ID } from "@/lib/validation/toy-id";

// Doodle scenes for the log step's intro story. Every scene is drawn on a
// 240 x 150 board in the background doodles' style: Forest lines, soft fills.

/** The shared board: same stroke style for every scene. */
function Board({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 240 150"
      className="size-full stroke-forest/60"
      fill="none"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** A line the scene's teaching motion draws itself (not the generic draw-in). */
function HeroLine({ part, ...props }: { part: string } & React.SVGProps<SVGPathElement>) {
  return <path data-hero={part} data-motion-start="undrawn" pathLength={1} {...props} />;
}

function Sparkle({ x, y, part }: { x: number; y: number; part: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.45)`}>
      <HeroLine part={part} d={SPARKLE} className="stroke-mustard" strokeWidth={3.5} />
    </g>
  );
}

const all = (stage: HTMLElement, part: string) => stage.querySelectorAll(`[data-hero="${part}"]`);

/** Draws the hero lines named `part`, after what is already on the timeline. */
function draw(tl: gsap.core.Timeline, stage: HTMLElement, part: string, duration = 0.6, position = ">") {
  const lines = all(stage, part);
  tl.set(lines, { autoAlpha: 1 }, position).to(lines, { strokeDashoffset: 0, duration, ease: "power1.inOut", stagger: 0.3 }, "<");
}

// 1. Where the Toy ID is: the lid sticker, then the ID typing into its box.
function StickerVisual() {
  return (
    <Board>
      <rect data-fill data-motion-start="hidden" x="30" y="14" width="180" height="122" rx="10" className="fill-white stroke-none" />
      <DrawLine d="M40 14h160a10 10 0 0 1 10 10v102a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z" />
      <DrawLine d="M46 30h36v36H46z" />
      {[[50, 34, 10], [68, 34, 10], [50, 52, 10], [66, 52, 4], [72, 58, 6]].map(([x, y, s]) => (
        <rect key={`${x}-${y}`} data-fill data-motion-start="hidden" x={x} y={y} width={s} height={s} className="fill-forest/60 stroke-none" />
      ))}
      <DrawLine d="M94 34h96M94 46h70M94 58h84" />
      <text data-fill data-motion-start="hidden" x="46" y="88" fontSize="8" fontWeight="700" letterSpacing="1" className="fill-forest stroke-none">
        TOY ID
      </text>
      <DrawLine d="M46 94h148v26H46z" />
      <text x="56" y="111" fontSize="11" fontWeight="700" letterSpacing="1.2" className="fill-ink stroke-none">
        {EXAMPLE_TOY_ID.split("").map((char, i) => (
          <tspan key={i} data-char data-motion-start="hidden">
            {char}
          </tspan>
        ))}
      </text>
      <HeroLine part="ring" d="M38 107c0-15 42-19 84-19s82 4 82 19-41 21-83 21-83-6-83-21z" className="stroke-mustard" strokeWidth={3} />
    </Board>
  );
}

// 2. The lid's numbered list, with the family's name written on the next line.
function listVisual(yourPlace: number) {
  const first = Math.max(1, yourPlace - 4);
  const rows = Array.from({ length: 5 }, (_, i) => first + i);

  return function ListVisual() {
    return (
      <Board>
        {rows.map((place, i) => {
          const y = 34 + i * 24;
          const isYou = place === yourPlace;
          return (
            <g key={place}>
              {isYou && <rect data-hero-fill="you" data-motion-start="hidden" x="54" y={y - 18} width="150" height="20" rx="4" className="fill-mustard/30 stroke-none" />}
              <text data-fill data-motion-start="hidden" x="36" y={y - 3} fontSize="9" fontWeight="700" className="fill-moss stroke-none">
                {place}
              </text>
              <DrawLine d={`M56 ${y}h140`} className="stroke-moss/60" />
              {place < yourPlace && <DrawLine d={`M62 ${y - 7}q5-8 10 0t10 0t10 0t10 0`} />}
              {isYou && (
                <HeroLine
                  part="name"
                  d={`M62 ${y - 5}c3-12 9-12 9-2s5 6 9-2 6-8 8 0 4 6 9-1 5-6 8 1 6 4 10-3`}
                  className="stroke-forest"
                  strokeWidth={2.25}
                />
              )}
            </g>
          );
        })}
        <Sparkle x={196} y={34 + rows.indexOf(yourPlace) * 24 - 30} part="spark" />
      </Board>
    );
  };
}

// 3. A message card writing itself, a heart, then the team's check mark.
function MessageVisual() {
  return (
    <Board>
      <rect data-fill data-motion-start="hidden" x="40" y="20" width="160" height="104" rx="8" className="fill-white stroke-none" />
      <DrawLine d="M48 20h144a8 8 0 0 1 8 8v88a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" />
      <DrawLine d="M54 40h46" strokeWidth={3} />
      <DrawLine d="M160 40h26" className="stroke-moss/60" />
      <HeroLine part="write" d="M54 62h128" />
      <HeroLine part="write" d="M54 77h112" />
      <HeroLine part="write" d="M54 92h76" />
      <path data-hero-fill="heart" data-motion-start="hidden" d="M190 20c-7-7-15-1-10 6l10 9 10-9c5-7-3-13-10-6z" className="fill-salmon/70 stroke-forest/60" />
      <circle data-hero-fill="check" data-motion-start="hidden" cx="192" cy="118" r="14" className="fill-lilac stroke-forest/60" />
      <HeroLine part="check" d="M185 118l5 5 9-10" className="stroke-forest" strokeWidth={2.25} />
    </Board>
  );
}

/** The four scenes: log, name, message, pass on. */
export function logScenes(yourPlace: number): StoryScene[] {
  return [
    {
      id: "find",
      title: "Find the Toy ID inside the lid",
      line: "It’s printed on the sticker, next to the QR code.",
      Visual: StickerVisual,
      play(tl, stage) {
        tl.to(stage.querySelectorAll("[data-char]"), { autoAlpha: 1, duration: 0.01, stagger: 0.07 }, ">");
        draw(tl, stage, "ring", 0.7, ">0.1");
      },
    },
    {
      id: "name",
      title: "Add your family’s first name",
      line: `You’ll be family ${yourPlace} on this toy’s journey.`,
      Visual: listVisual(yourPlace),
      play(tl, stage) {
        tl.to(stage.querySelectorAll('[data-hero-fill="you"]'), { autoAlpha: 1, duration: MOTION.base }, ">");
        draw(tl, stage, "name", 1.1);
        draw(tl, stage, "spark", 0.4);
      },
    },
    {
      id: "message",
      title: "Leave a message for the next family",
      line: "Our team reads every message before it’s shared.",
      Visual: MessageVisual,
      play(tl, stage) {
        draw(tl, stage, "write", 0.5);
        tl.fromTo(
          stage.querySelectorAll('[data-hero-fill="heart"]'),
          { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" },
          { autoAlpha: 1, scale: 1, duration: MOTION.entrance, ease: MOTION.ease },
          ">",
        );
        tl.to(stage.querySelectorAll('[data-hero-fill="check"]'), { autoAlpha: 1, duration: MOTION.base }, ">0.1");
        draw(tl, stage, "check", 0.35);
      },
    },
    {
      id: "pass-on",
      title: "Then pass it on",
      line: "Hand the toy to a new family, so they can add their name.",
      Visual: PassOnArt,
      play: playPassOn,
    },
  ];
}
