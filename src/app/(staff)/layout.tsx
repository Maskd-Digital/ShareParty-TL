import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Staff · ShareParty Toy Passport",
  robots: { index: false, follow: false },
};

export default function StaffLayout({ children }: LayoutProps<"/">) {
  return children;
}
