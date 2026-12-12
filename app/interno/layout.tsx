import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "../globals.css";

export const metadata: Metadata = {
  title: "Opus Nex | Área interna",
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#0B0D12", width: "device-width", initialScale: 1 };

// Área interna: fora do /pt e /en, fora do menu e do sitemap.
export default function InternoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh bg-ink text-pure">{children}</body>
    </html>
  );
}
