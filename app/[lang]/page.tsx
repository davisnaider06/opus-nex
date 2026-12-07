import type { Lang } from "@/content/site";
import Site from "@/components/Site";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <Site lang={lang === "en" ? "en" : ("pt" as Lang)} />;
}
