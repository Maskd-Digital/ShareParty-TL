import { Section } from "@/components/ui/section";

import { QrScan } from "./qr-scan";

type ScanSectionProps = {
  title: string;
  intro: string;
  buttonLabel: string;
  variant: "primary" | "secondary"; // primary only where scanning is the main action
};

/**
 * The scan block. Used on the toy page (scan another toy); also built for
 * the landing page, which is disabled for now (app/(public)/_landing).
 */
export function ScanSection({ title, intro, buttonLabel, variant }: ScanSectionProps) {
  return (
    <Section id="scan" title={title} intro={intro}>
      <QrScan label={buttonLabel} variant={variant} />
    </Section>
  );
}
