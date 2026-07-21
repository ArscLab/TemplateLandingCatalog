import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontSans } from "@/lib/fonts";
import { themeScript } from "@/lib/theme-script";
import { NavShell } from "@/components/ui/NavShell";
import { FooterShell } from "@/components/ui/FooterShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Autolotes — Catálogo Visual",
  description: "Catálogo visual premium para autolotes. Fase 1 (frontend).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={fontSans.variable}>
      <head>
        {/* Anti-FOUC: script inline bloqueante antes del paint, vía themeScript
            (constante estática sin input de usuario, ver src/lib/theme-script.ts —
            nada que sanitizar). Con hijos JSX (`<script>{themeScript}</script>`)
            React sólo lo ejecuta en el primer parseo HTML del navegador y lo omite
            al reconciliar una rama vía streaming/boundary (p.ej. el
            HTTPAccessFallbackBoundary de notFound()), dejando data-theme sin fijar
            en esas rutas — por eso va como __html de abajo, no como texto hijo. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {/* Skip-link: primer foco tabulable, salta el chrome hacia el contenido. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          Saltar al contenido
        </a>
        <NavShell />
        <main id="main">{children}</main>
        <FooterShell />
      </body>
    </html>
  );
}
