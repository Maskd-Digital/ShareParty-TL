type ContainerProps = {
  size?: "family" | "wide"; // 440px forms, 1120px wide pages
  className?: string;
  children: React.ReactNode;
};

/** Centred column with the page gutters (20 / 32 / 48). */
export function Container({ size = "wide", className = "", children }: ContainerProps) {
  const width = size === "family" ? "max-w-family" : "max-w-wide";

  return (
    <div className={`mx-auto w-full px-5 sm:px-8 md:px-12 ${width} ${className}`}>
      {children}
    </div>
  );
}
