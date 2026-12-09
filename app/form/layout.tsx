import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "../globals.css";

export const metadata: Metadata = {
  title: "Opus Nex | Agende uma apresentação",
  description: "Veja como aplicar IA no seu negócio. Agende uma conversa com a Opus Nex.",
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#0B0D12", width: "device-width", initialScale: 1 };

// /form tem layout próprio (fora do /pt e /en): página clara, focada só no formulário.
export default function FormLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-white text-[#0b0d12]">{children}</body>
    </html>
  );
}
