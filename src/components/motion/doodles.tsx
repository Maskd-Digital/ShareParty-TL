// Hand-drawn style doodles for the page background, after the brand mark's
// jigsaw piece, dice, smile and ruler. Decorative only.
//
// Strokes use pathLength=1 so they can be "drawn" by animating
// stroke-dashoffset from 1 to 0 (start state in globals.css). Fills are
// separate shapes, so they can fade in after the line is drawn.

export type DoodleKind = "puzzle" | "dice" | "smile" | "ruler" | "sparkle" | "squiggle";
export type DoodleFill = "mustard" | "salmon" | "lilac";

const FILLS: Record<DoodleFill, string> = {
  mustard: "fill-mustard/45",
  salmon: "fill-salmon/40",
  lilac: "fill-lilac",
};

export const PUZZLE =
  "M8 14h8c0-4 2-6 4-6s4 2 4 6h8v8c4 0 6 2 6 4s-2 4-6 4v8h-8c0 4-2 6-4 6s-4-2-4-6H8v-8" +
  "c4 0 6-2 6-4s-2-4-6-4z";
export const SPARKLE = "M24 8q2 14 16 16q-14 2-16 16q-2-14-16-16q14-2 16-16z";

/** A doodle line that draws itself: data-draw marks it for the animation. */
export function DrawLine(props: React.SVGProps<SVGPathElement>) {
  return <path data-draw data-motion-start="undrawn" pathLength={1} {...props} />;
}

function Dots({ points }: { points: [number, number][] }) {
  return points.map(([cx, cy]) => (
    <circle key={`${cx}-${cy}`} data-fill data-motion-start="hidden" cx={cx} cy={cy} r={2.2} className="fill-forest/50" />
  ));
}

export function Doodle({ kind, fill = "mustard" }: { kind: DoodleKind; fill?: DoodleFill }) {
  const tint = FILLS[fill];

  return (
    <svg
      viewBox="0 0 48 48"
      className="size-full overflow-visible stroke-forest/45"
      fill="none"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "puzzle" && (
        <>
          <path data-fill data-motion-start="hidden" d={PUZZLE} className={`${tint} stroke-none`} />
          <DrawLine d={PUZZLE} />
        </>
      )}

      {kind === "dice" && (
        <>
          <rect data-fill data-motion-start="hidden" x="10" y="10" width="28" height="28" rx="6" className={`${tint} stroke-none`} />
          <DrawLine d="M16 10h16a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" />
          <Dots points={[[18, 18], [24, 24], [30, 30]]} />
        </>
      )}

      {kind === "smile" && (
        <>
          <DrawLine d="M24 6a18 18 0 1 1 0 36a18 18 0 1 1 0-36z" />
          <DrawLine d="M15 27q9 9 18 0" />
          <Dots points={[[18, 19], [30, 19]]} />
        </>
      )}

      {kind === "ruler" && (
        <>
          <rect data-fill data-motion-start="hidden" x="4" y="18" width="40" height="12" rx="2" className={`${tint} stroke-none`} />
          <DrawLine d="M6 18h36a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" />
          <DrawLine d="M10 18v5M16 18v3M22 18v5M28 18v3M34 18v5M40 18v3" />
        </>
      )}

      {kind === "sparkle" && (
        <>
          <path data-fill data-motion-start="hidden" d={SPARKLE} className={`${tint} stroke-none`} />
          <DrawLine d={SPARKLE} />
        </>
      )}

      {kind === "squiggle" && <DrawLine d="M2 26q5.5-10 11 0t11 0t11 0t11 0" />}
    </svg>
  );
}
