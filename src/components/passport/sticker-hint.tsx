/**
 * A small doodle of the lid sticker with the TOY ID box picked out in
 * Mustard, for the "where is my ID" hint. Decorative: the text says it too.
 */
export function StickerHint({ className = "w-24" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 64"
      aria-hidden="true"
      className={`${className} shrink-0 stroke-forest/60`}
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="92" height="60" rx="6" className="fill-white stroke-none" />
      <path d="M8 2h80a6 6 0 0 1 6 6v48a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" />
      <path d="M9 9h20v20H9z" />
      <path d="M36 12h48M36 20h34" className="stroke-moss/50" />
      <rect x="9" y="40" width="78" height="15" rx="2" className="fill-mustard/45 stroke-none" />
      <path d="M9 40h78v15H9z" className="stroke-forest" />
      <path d="M15 48h40" className="stroke-forest" strokeWidth={2} strokeDasharray="3 3" />
    </svg>
  );
}
