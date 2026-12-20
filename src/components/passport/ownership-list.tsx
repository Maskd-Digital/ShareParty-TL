import type { Owner } from "@/lib/data/toys";
import { formatMonth } from "@/lib/format";

type OwnershipListProps = {
  owners: Owner[];
  goal: number;
};

/**
 * The lid's "This toy belongs to" list: numbered lines that families fill
 * in order. Two columns of five from 640px, like the sticker.
 */
export function OwnershipList({ owners, goal }: OwnershipListProps) {
  return (
    <ol className="grid gap-x-8 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5">
      {Array.from({ length: goal }, (_, i) => {
        const owner = owners[i];

        return (
          <li key={i} className="flex min-h-12 items-end gap-3 border-b border-moss/40 pb-2">
            <span className="caps-label w-6 text-moss">{i + 1}</span>

            {owner ? (
              <p>
                <span className="font-bold text-forest">{owner.firstName}</span>
                <span className="text-small text-moss">
                  {" "}
                  · {owner.town} · {formatMonth(owner.month)}
                </span>
              </p>
            ) : (
              // Empty line stays a quiet rule, as on the printed lid.
              <span className="sr-only">Open for the next family</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
