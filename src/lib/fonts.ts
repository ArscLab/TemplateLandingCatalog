import localFont from "next/font/local";

/* Space Grotesk (variable 400–700, OFL) self-hosted en public/fonts.
   Expuesta como --font-sans; se aplica vía className en el <html> del layout
   y se consume con la utilidad `font-sans`. Sin CDN de Google Fonts.

   `display: "optional"` (no "swap"): en móvil throttled (slow-4G simulado) el
   woff2 llega ~2.7s y, con "swap", el navegador RE-pinta el texto al cargar la
   fuente y Chrome vuelve a registrar ese repintado como el LCP → LCP ~3s aunque
   el texto ya era visible en el fallback a ~0.9s (FCP). Con "optional" el
   navegador usa el fallback métrico (el `@font-face … Fallback` con
   `size-adjust` que genera next/font, CLS 0) para toda esa carga y NO hace swap
   → el LCP queda en el primer paint (~FCP). En conexiones normales la fuente
   entra dentro de la ventana y se usa Space Grotesk; en localhost (e2e) carga
   instantánea, así que las capturas visuales no cambian. */
export const fontSans = localFont({
  src: "../../public/fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
  style: "normal",
  display: "optional",
  variable: "--font-sans",
  fallback: ["system-ui", "sans-serif"],
});
