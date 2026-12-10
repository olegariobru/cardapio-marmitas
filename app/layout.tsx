import type { Metadata } from "next";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { store } from "@/lib/env";

export const metadata: Metadata = {
  title: `${store.name}: cardápio de marmitas fit`,
  description: "Marmitas com calorias e macros em cada prato. Peça avulso ou em kit semanal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
