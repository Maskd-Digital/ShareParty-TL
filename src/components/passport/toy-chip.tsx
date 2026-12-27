import type { ToyPassport } from "@/lib/data/toys";

type ToyChipProps = Pick<ToyPassport, "kind" | "pieces" | "ageMin">;

/** "16 pieces · Ages 3+" pill, as on the assortment sheet; no age until it is confirmed. */
export function ToyChip({ kind, pieces, ageMin }: ToyChipProps) {
  const unit = kind === "cubes" ? "cubes" : "pieces";

  return (
    <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-small font-bold text-forest">
      {pieces} {unit}
      {ageMin !== null && ` · Ages ${ageMin}+`}
    </span>
  );
}
