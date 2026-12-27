import { Section } from "@/components/ui/section";

import { QrScan } from "./qr-scan";

type ScanSectionProps = {
  title: string;
  intro: string;
  buttonLabel: string;
  variant: "primary" | "secondary"; // primary only where scanning is the main action
};

/**
 * The scan block, used on the toy page to open another toy. Variant
 * "primary" is for a page where scanning is the main action.
 */
export function ScanSection({ title, intro, buttonLabel, variant }: ScanSectionProps) {
  return (
    <Section id="scan" title={title} intro={intro}>
      <QrScan label={buttonLabel} variant={variant} />
    </Section>
  );
}
