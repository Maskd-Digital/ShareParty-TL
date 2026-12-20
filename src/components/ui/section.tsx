type SectionProps = {
  id: string; // anchor target and heading id
  title: string;
  intro?: string;
  children: React.ReactNode;
};

/** A titled page section, labelled by its heading for screen readers. */
export function Section({ id, title, intro, children }: SectionProps) {
  const headingId = `${id}-title`;

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-6">
      <h2 id={headingId} className="font-display text-section text-forest">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-[65ch] text-moss">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
