import type { Metadata } from "next";
import { Newsreader, Source_Sans_3 } from "next/font/google";
import { connection } from "next/server";
import { getDictionary } from "@/lib/i18n";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Desempenho",
    template: "%s · Desempenho",
  },
  description:
    "Internal portal for published performance policies and performance updates. Example items are demonstration text, not official Angolan labor law.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const dict = getDictionary();

  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-background text-foreground">
        <a href="#content" className="skip-link">
          {dict.nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
