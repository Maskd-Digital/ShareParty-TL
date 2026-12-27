type SegmentedToggleProps<T extends string> = {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Pill of two or three choices. Real radio buttons, so arrow keys work. */
export function SegmentedToggle<T extends string>({ name, legend, options, value, onChange }: SegmentedToggleProps<T>) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex rounded-full border-[1.5px] border-forest bg-white p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full px-4 font-bold transition-colors duration-150 ease-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest ${
              option.value === value ? "bg-forest text-paper" : "text-forest hover:bg-forest/8"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
