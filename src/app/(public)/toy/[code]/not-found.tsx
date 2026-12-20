import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

// Shown when a QR code points to a toy we don't know.
export default function ToyNotFound() {
  return (
    <Container size="family" className="py-12">
      <h1 className="font-display text-title text-forest">We couldn&rsquo;t find this toy</h1>
      <p className="mt-4">
        The QR code may be damaged. Scan the code on the lid again, or type the
        web address printed under it.
      </p>
      <div className="mt-8">
        <ButtonLink href="/">Go to the home page</ButtonLink>
      </div>
    </Container>
  );
}
