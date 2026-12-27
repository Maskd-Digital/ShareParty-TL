import type { Metadata } from "next";
import { Lato, Yeseva_One } from "next/font/google";
import "./globals.css";

const yesevaOne = Yeseva_One({
  variable: "--font-yeseva-one",
  weight: "400",
  subsets: ["latin"],
});

const lato = Lato({
  variable: "--font-lato",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShareParty Toy Passport",
  description: "Follow a ShareParty toy's journey from family to family.",
  // The brand mark, dark or light to suit the browser's theme. app/favicon.ico
  // is the fallback for browsers that don't show SVG icons.
  icons: {
    icon: [
      { url: "/brand/mark-dark.svg", type: "image/svg+xml", sizes: "any", media: "(prefers-color-scheme: light)" },
      { url: "/brand/mark-light.svg", type: "image/svg+xml", sizes: "any", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${yesevaOne.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
