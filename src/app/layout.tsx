import type { Metadata } from "next";
import { Newsreader, Noto_Sans_SC, Source_Sans_3 } from "next/font/google";
import { connection } from "next/server";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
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

const notoSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Desempenho",
    template: "%s · Desempenho",
  },
  description:
    "Portal interno de políticas de desempenho e publicação de resultados para liderança local.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <html
      lang={locale === "zh" ? "zh-Hans" : "pt"}
      className={`${sourceSans.variable} ${newsreader.variable} ${notoSans.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-background text-foreground">
        <a href="#conteudo" className="skip-link">
          {dict.nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
