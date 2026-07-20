import localFont from "next/font/local";

/* Space Grotesk (variable 400–700, OFL) self-hosted en public/fonts.
   Expuesta como --font-sans; se aplica vía className en el <html> del layout
   y se consume con la utilidad `font-sans`. Sin CDN de Google Fonts. */
export const fontSans = localFont({
  src: "../../public/fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-sans",
  fallback: ["system-ui", "sans-serif"],
});
