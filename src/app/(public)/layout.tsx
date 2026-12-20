import { PassportBanner } from "@/components/shell/passport-banner";
import { SiteFooter } from "@/components/shell/site-footer";
import { SiteHeader } from "@/components/shell/site-header";

// Shell shared by every family-facing page.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <PassportBanner />
      <SiteHeader />
      <main className="flex-1 py-8 md:py-12">{children}</main>
      <SiteFooter />
    </>
  );
}
