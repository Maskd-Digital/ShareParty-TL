import { HowItWorks } from "@/components/passport/how-it-works";
import { ScanSection } from "@/components/passport/scan-section";
import { Container } from "@/components/ui/container";

// DISABLED, out of scope for now. The _ folder keeps it out of routing.
// To enable, move this file to app/(public)/page.tsx.
//
// Landing page for anyone who arrives without scanning: typed address,
// shared link or a return visit. Scanning is the one main action here.
export default function HomePage() {
  return (
    <Container className="flex flex-col gap-12 md:gap-16">
      <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
        <div className="md:pt-8">
          <h1 className="font-display text-display text-forest">One toy carries many stories</h1>
          <p className="mt-4 max-w-[65ch]">
            ShareParty toys travel from family to family. Each one keeps a passport: who
            played with it, where, and the messages they left for the next family.
          </p>
        </div>

        {/* Raised card so the scan action stands apart from the story. */}
        <div className="rounded-panel border border-line bg-white p-6 sm:p-8">
          <ScanSection
            title="Scan your toy"
            intro="Point your camera at the QR code on the lid and we'll open the toy's page."
            buttonLabel="Scan the QR code"
            variant="primary"
          />
        </div>
      </div>

      <HowItWorks />
    </Container>
  );
}
