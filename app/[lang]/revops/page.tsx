import type { Metadata } from "next";
import type { Lang } from "@/content/site";
import { revops } from "@/content/revops";
import Revops from "@/components/Revops";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = revops[lang === "en" ? "en" : "pt"];
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${lang}/revops`, languages: { "pt-BR": "/pt/revops", en: "/en/revops" } },
    openGraph: { title: t.meta.title, description: t.meta.description, url: `/${lang}/revops`, type: "website" },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <Revops lang={lang === "en" ? "en" : ("pt" as Lang)} />;
}
