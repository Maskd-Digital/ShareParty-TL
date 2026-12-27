type NoteProps = {
  title?: string;
  children: React.ReactNode;
};

/** Mustard-tinted hint panel with Ink text (never white on Mustard). */
export function Note({ title, children }: NoteProps) {
  return (
    <div className="rounded-sp bg-mustard/20 p-4 text-small text-ink">
      {title && <p className="font-bold">{title}</p>}
      <div className={title ? "mt-1" : ""}>{children}</div>
    </div>
  );
}
