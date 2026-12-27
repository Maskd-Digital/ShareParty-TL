import { DrawLine, SPARKLE } from "./doodles";

// The toy carried from one family's house to the next. Shared by the log
// intro story's last scene and the pass-on page, so both tell it the same way.

function House({ x, fill }: { x: number; fill: string }) {
  return (
    <g>
      <path data-fill data-motion-start="hidden" d={`M${x} 124V96l26-22 26 22v28z`} className={`${fill} stroke-none`} />
      <DrawLine d={`M${x} 124V96l26-22 26 22v28zM${x + 20} 124v-14h12v14`} />
    </g>
  );
}

type PassOnArtProps = {
  /** Fill of the first family's house; change it when the board sits on Lilac. */
  fromFill?: string;
};

/** Two houses, a dotted path between them and the toy box. 240 x 150 board. */
export function PassOnArt({ fromFill = "fill-lilac" }: PassOnArtProps) {
  return (
    <svg
      viewBox="0 0 240 150"
      className="size-full stroke-forest/60"
      fill="none"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <DrawLine d="M12 124h216" className="stroke-moss/60" />
      <House x={16} fill={fromFill} />
      <House x={172} fill="fill-mustard/45" />
      <path data-fill data-motion-start="hidden" d="M64 80Q120 16 176 80" strokeDasharray="3 7" className="stroke-forest/40" />
      <g data-toy>
        <rect x="52" y="70" width="24" height="18" rx="3" className="fill-salmon/70 stroke-forest/70" />
        <path d="M52 76h24" className="stroke-forest/70" />
      </g>
      <g transform="translate(214 74) scale(0.45)">
        <path data-arrival data-motion-start="undrawn" pathLength={1} d={SPARKLE} className="stroke-mustard" strokeWidth={3.5} />
      </g>
    </svg>
  );
}

/** Adds the carry to a timeline: steady across, up, then down to the next family's door, then a sparkle. */
export function playPassOn(tl: gsap.core.Timeline, root: Element) {
  const toy = root.querySelectorAll("[data-toy]");
  const sparkle = root.querySelectorAll("[data-arrival]");

  tl.addLabel("carry", ">")
    .to(toy, { x: 130, duration: 1.4, ease: "power1.inOut" }, "carry")
    .to(toy, { y: -32, duration: 0.6, ease: "power1.out" }, "carry")
    .to(toy, { y: 36, duration: 0.8, ease: "power1.in" }, "carry+=0.6")
    .set(sparkle, { autoAlpha: 1 })
    .to(sparkle, { strokeDashoffset: 0, duration: 0.4, ease: "power1.out" });
}
