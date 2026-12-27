import { RollIn } from "@/components/motion/roll-in";
import { Section } from "@/components/ui/section";

const STEPS = [
  {
    title: "Log the toy",
    text: "Type the ID printed on the sticker inside the lid.",
  },
  {
    title: "Leave a message",
    text: "Tell the next family what you loved, or a tip for the tricky part.",
  },
  {
    title: "Pass it on",
    text: "Hand the toy to the next family so they can add their story.",
  },
];

/** The three steps every family follows. Mustard numbers are the page accent. */
export function HowItWorks() {
  return (
    <Section id="how-it-works" title="How it works">
      <RollIn>
        <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                data-roll
                data-motion-start="hidden"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mustard font-bold text-ink"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-bold text-forest">{step.title}</h3>
                <p className="mt-1 text-small text-moss">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </RollIn>
    </Section>
  );
}
