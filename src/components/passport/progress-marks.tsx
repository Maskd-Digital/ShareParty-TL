type ProgressMarksProps = {
  count: number;
  goal: number;
};

/** Ruler ticks, one per family: filled for logged, outlined for open. */
export function ProgressMarks({ count, goal }: ProgressMarksProps) {
  const filled = Math.min(count, goal);

  return (
    <div>
      {/* The caption carries the meaning; the ticks are decoration. */}
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: goal }, (_, i) => (
          <span
            key={i}
            className={`h-3 flex-1 rounded-[2px] border-[1.5px] border-forest ${
              i < filled ? "bg-forest" : ""
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-small font-bold text-forest">
        {filled} of {goal} families so far
      </p>
    </div>
  );
}
