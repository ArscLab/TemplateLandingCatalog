import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import { fontSans } from "@/lib/fonts";
import { themeScript } from "@/lib/theme-script";
import { siteUrl } from "@/lib/seo";
import { metaHomeTitulo, metaHomeDescripcion } from "@/content/site";
import { NavShell } from "@/components/ui/NavShell";
import { FooterShell } from "@/components/ui/FooterShell";
import "./globals.css";

/* metadataBase resuelve los canonical/OG relativos que cada page.tsx declara
   (alternates.canonical, openGraph.images de next/og). Cada ruta pisa
   title/description; los de acá son el fallback (equivalen a los de home). */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: metaHomeTitulo,
  description: metaHomeDescripcion,
};

/* theme-color por tema (AST-03): mismos hex que --background en tokens.css
   para dark/light — el navegador no puede leer variables CSS acá (metadata es
   un objeto plano, no className/style), así que el hex literal es obligatorio;
   no dispara check:tokens (esa regla sólo mira className/style, no objetos de
   metadata). */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F8FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0D10" },
  ],
};

/* Piso ISR (CDD §4 Revalidación): 300s en todas las rutas de (frontend); los
   hooks afterChange/afterDelete de Payload revalidan on-demand al publicar. */
export const revalidate = 300;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const payload = await getPayload({ config });
  const [nav, site] = await Promise.all([
    payload.findGlobal({ slug: "nav" }),
    payload.findGlobal({ slug: "site" }),
  ]);

  return (
    <html lang="es" suppressHydrationWarning className={fontSans.variable}>
      <head>
        {/* Anti-FOUC: script inline pasado como texto hijo (children), NO como
            dangerouslySetInnerHTML (ARQUITECTURA.md exige sanitizar con DOMPurify
            cualquier HTML dinámico, y DOMPurify no aplica a JS inline — por eso el
            texto hijo es el sink correcto acá). themeScript es una constante
            estática sin input de usuario (ver src/lib/theme-script.ts), así que
            React lo emite verbatim y corre bloqueante antes del paint en la carga
            normal. Límite conocido: en el render diferido del
            HTTPAccessFallbackBoundary de notFound() (ver not-found.tsx/error.tsx),
            React no ejecuta hijos de <script> al reconciliar client-side, así que
            data-theme puede no fijarse ahí — mitigado con el fallback de `:root` en
            tokens.css (mismos valores que [data-theme="dark"]) para que esas rutas
            nunca queden sin color resuelto. */}
        <script>{themeScript}</script>
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {/* Skip-link: primer foco tabulable, salta el chrome hacia el contenido. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          Saltar al contenido
        </a>
        <NavShell nav={nav} site={site} />
        <main id="main">{children}</main>
        <FooterShell nav={nav} site={site} />
      </body>
    </html>
  );
}
