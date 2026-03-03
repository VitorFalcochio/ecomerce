import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VAPT Marketplace",
  description: "Marketplace multi-vendedor preparado para escala"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
