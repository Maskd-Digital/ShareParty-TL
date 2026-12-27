import { DrawLine } from "@/components/motion/doodles";
import { DrawIn } from "@/components/motion/draw-in";

/** A speech bubble that writes itself, with a heart: the page's one doodle. */
export function MessageDoodle({ className = "w-20" }: { className?: string }) {
  return (
    <DrawIn className={className}>
      <svg viewBox="0 0 80 64" className="w-full stroke-forest/70" fill="none" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path data-fill data-motion-start="hidden" d="M10 6h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H30l-12 10v-10h-8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" className="fill-white stroke-none" />
        <DrawLine d="M10 6h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H30l-12 10v-10h-8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" />
        <DrawLine d="M14 18h36M14 27h44M14 36h24" className="stroke-moss/60" />
        <path data-fill data-motion-start="hidden" d="M66 6c-5-5-12 0-8 5l8 8 8-8c4-5-3-10-8-5z" className="fill-salmon/70 stroke-forest/60" />
      </svg>
    </DrawIn>
  );
}
