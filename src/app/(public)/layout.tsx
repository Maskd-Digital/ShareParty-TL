import { SiteFooter } from "@/components/shell/site-footer";
import { SiteHeader } from "@/components/shell/site-header";
import { TestBanner } from "@/components/shell/test-banner";

// Shell shared by every family-facing page.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TestBanner />
      <SiteHeader />
      <main className="flex-1 py-8 md:py-12">{children}</main>
      <SiteFooter />
    </>
  );
}
