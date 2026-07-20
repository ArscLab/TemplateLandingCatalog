import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontSans } from "@/lib/fonts";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Autolotes — Catálogo Visual",
  description: "Catálogo visual premium para autolotes. Fase 1 (frontend).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={fontSans.variable}>
      <head>
        {/* Anti-FOUC: script inline pasado como texto hijo (children). themeScript es
            una constante estática sin caracteres HTML especiales, así que React lo
            emite verbatim y corre bloqueante antes del paint. No se usa inyección de
            HTML crudo: no hay sink de HTML dinámico que sanitizar. */}
        <script>{themeScript}</script>
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
