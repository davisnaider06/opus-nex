import type { Metadata } from "next";
import { Silkscreen, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/geist";
import { notFound } from "next/navigation";
import { BRAND, langs, text, type Lang } from "@/content/site";
import "../globals.css";

// Tipografia: Silkscreen (pixel, títulos), DM Sans (texto), IBM Plex Mono (specs e tags)
const display = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-display" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans-dm" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-plex" });
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://opusnex.com.br";

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = text[lang as Lang] ?? text.pt;
  return {
    metadataBase: new URL(base),
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${lang}`, languages: { "pt-BR": "/pt", en: "/en", "x-default": "/pt" } },
    openGraph: { title: t.meta.title, description: t.meta.description, url: `/${lang}`, siteName: BRAND, type: "website" },
    icons: { icon: "/icon.svg" },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!langs.includes(lang as Lang)) notFound();
  const t = text[lang as Lang];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: BRAND, url: base, slogan: "Intelligence. Creation. Evolution.", description: t.meta.description },
      { "@type": "WebSite", name: BRAND, url: base, inLanguage: lang === "pt" ? "pt-BR" : "en" },
    ],
  };
  return (
    <html lang={lang === "pt" ? "pt-BR" : "en"} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
