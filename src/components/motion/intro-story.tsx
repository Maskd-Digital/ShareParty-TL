"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/use-reduced-motion";

export type StoryScene = {
  id: string;
  title: string; // up to ~8 words
  line: string;
  /** Doodle art for the scene; mark lines with data-draw and fills with data-fill. */
  Visual: React.ComponentType;
  /** Adds the motion that teaches the idea, after the doodle has drawn. */
  play?: (tl: gsap.core.Timeline, stage: HTMLElement) => void;
};

type IntroStoryProps = {
  label: string; // names the story for screen readers
  scenes: StoryScene[];
  finalLabel: string; // the one action on the last scene
  onFinish: () => void; // final action or Skip
};

// A press longer than this pauses the story instead of counting as a tap.
const HOLD_MS = 180;

/**
 * A short, self-playing explainer: one doodle scene at a time, progress bars
 * on top, ending in one action. Tap right or left to move, hold to pause.
 * With reduced motion nothing plays on its own: scenes show drawn, with
 * Back and Next.
 */
export function IntroStory({ label, scenes, finalLabel, onFinish }: IntroStoryProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const press = useRef<{ timer?: number; held: boolean }>({ held: false });

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  const scene = scenes[index];
  const isLast = index === scenes.length - 1;

  // One clock per scene: the progress bar and the doodles share a timeline,
  // so pausing stops both together.
  useGSAP(
    (_, contextSafe) => {
      const stageEl = stage.current;
      const bars = gsap.utils.toArray<HTMLElement>("[data-bar]", root.current);
      const bar = bars[index];
      // Reduced motion: no timeline, so nothing plays or advances on its own.
      // (Not gsap.matchMedia: nested in a context that reverts on every
      // scene change, it recursed.)
      if (!stageEl || !bar || !contextSafe || reduced) return;

      const advance = contextSafe(() => setIndex((i) => Math.min(i + 1, scenes.length - 1)));

      const lines = stageEl.querySelectorAll("[data-draw]");
      const tl = gsap.timeline();

      tl.fromTo(stageEl, { autoAlpha: 0, scale: 0.98 }, { autoAlpha: 1, scale: 1, duration: MOTION.base, ease: MOTION.ease }, 0)
        .fromTo(
          "[data-rise]",
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: MOTION.entrance, ease: MOTION.ease, stagger: MOTION.stagger },
          0.15,
        )
        .set(lines, { autoAlpha: 1 }, 0.1)
        .to(lines, { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut", stagger: 0.08 }, 0.1)
        .to(stageEl.querySelectorAll("[data-fill]"), { autoAlpha: 1, duration: MOTION.base, ease: MOTION.ease }, ">-0.2");

      scene.play?.(tl, stageEl);

      // Reverting the last scene restores its bar's old style, so set every bar here.
      tl.set(bars.slice(0, index), { scaleX: 1 }, 0)
        .set(bars.slice(index + 1), { scaleX: 0 }, 0)
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: MOTION.scene, ease: "none" }, 0);
      if (index < scenes.length - 1) tl.call(advance, undefined, MOTION.scene);

      timeline.current = tl;

      return () => {
        timeline.current = null;
      };
    },
    { scope: root, dependencies: [index, reduced], revertOnUpdate: true },
  );

  function goTo(next: number) {
    setPaused(false);
    setIndex(Math.max(0, Math.min(next, scenes.length - 1)));
  }

  function togglePause() {
    const tl = timeline.current;
    if (!tl) return;
    if (paused) tl.play();
    else tl.pause();
    setPaused(!paused);
  }

  // Hold anywhere on the picture to pause; a quick tap moves on or back.
  function onPointerDown() {
    press.current.held = false;
    press.current.timer = window.setTimeout(() => {
      press.current.held = true;
      timeline.current?.pause();
    }, HOLD_MS);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    window.clearTimeout(press.current.timer);
    if (press.current.held) {
      press.current.held = false;
      if (!paused) timeline.current?.play();
      return;
    }
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const tappedBack = event.clientX - left < width / 3;
    goTo(tappedBack ? index - 1 : index + 1);
  }

  function onPointerCancel() {
    window.clearTimeout(press.current.timer);
    if (press.current.held && !paused) timeline.current?.play();
    press.current.held = false;
  }

  return (
    <section ref={root} aria-label={label} className="rounded-panel border border-line bg-white p-4 sm:p-6">
      <div className="flex items-center gap-3">
        {/* Progress bars: done, current (filled by the clock), still to come. */}
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {scenes.map((s, i) => (
            <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-forest/15">
              {/* Inline transform, not a scale class: GSAP animates transform. */}
              <span
                data-bar={i}
                className="block h-full origin-left bg-forest"
                style={{ transform: i < index || (i === index && reduced) ? "none" : "scaleX(0)" }}
              />
            </span>
          ))}
        </div>

        {!reduced && (
          <button
            type="button"
            onClick={togglePause}
            aria-label={paused ? "Play the story" : "Pause the story"}
            className="flex size-12 items-center justify-center rounded-sp text-forest hover:bg-forest/8"
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
        )}
        <button
          type="button"
          onClick={onFinish}
          className="min-h-12 rounded-sp px-3 text-small font-bold text-forest underline underline-offset-4 hover:bg-forest/8"
        >
          Skip
        </button>
      </div>

      {/* The picture: tap zones and hold-to-pause. Buttons below do the same for keyboards. */}
      <div
        ref={stage}
        key={scene.id}
        aria-hidden="true"
        onPointerDown={reduced ? undefined : onPointerDown}
        onPointerUp={reduced ? undefined : onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onPointerCancel}
        onContextMenu={(e) => e.preventDefault()}
        className="mt-4 aspect-8/5 w-full touch-manipulation select-none rounded-sp bg-paper"
      >
        <scene.Visual />
      </div>

      <div aria-live="polite" className="mt-6 min-h-24">
        <p className="sr-only">
          Part {index + 1} of {scenes.length}
        </p>
        <h2 data-rise key={`${scene.id}-title`} className="font-display text-section text-forest">
          {scene.title}
        </h2>
        <p data-rise key={`${scene.id}-line`} className="mt-2 text-moss">
          {scene.line}
        </p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0} className="disabled:cursor-not-allowed disabled:opacity-40">
          Back
        </Button>
        {isLast ? (
          <Button onClick={onFinish}>{finalLabel}</Button>
        ) : (
          <Button variant="secondary" onClick={() => goTo(index + 1)}>
            Next
          </Button>
        )}
      </div>
    </section>
  );
}
