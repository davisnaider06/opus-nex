import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://opusnex.com.br";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["pt", "en"].flatMap((l) => [
    { url: `${base}/${l}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 1 },
    { url: `${base}/${l}/revops`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${base}/${l}/privacidade`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 },
  ]);
}
