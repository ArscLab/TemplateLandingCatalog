import { ImageResponse } from "next/og";
import { getPayload } from "payload";
import config from "@payload-config";

/* AST-04 — OG genérica (home + fallback de /vehiculos, /gracias, /privacidad,
   /terminos: Next usa la más cercana en el árbol de segmentos si una ruta no
   define la suya propia). Sin `fonts` propio: el único woff2 self-hosted
   (src/lib/fonts.ts) no es decodificable por el motor de next/og en esta
   versión ("Unsupported OpenType signature wOF2" — satori no trae el decoder
   de WOFF2); usa el fallback embebido de next/og, sin CDN de Google Fonts.

   Colores hex literales: satori renderiza fuera del DOM del navegador, no
   resuelve `var(--token)` de tokens.css — por eso son los únicos hex fuera de
   tokens.css/globals.css además de theme-color (layout.tsx). Son los mismos
   valores que [data-theme="dark"] (fondo grafito + primary). Ver excepción
   explícita en check-tokens.sh (regla del path `opengraph-image.tsx`).

   `alt`/`size`/`contentType` son exports que Next lee estáticamente (no
   soportan `async`/Local API) — `alt` queda como literal, mismo texto que
   `site.nombre` + `site.seo.ogClaim` sembrados (paso 006); el contenido
   VISIBLE de la imagen (default export, sí async) resuelve contra Payload.
   Excepción documentada en CLAUDE.md §Decisiones (Prompt 11). */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Vértice Automotores — Autos usados verificados";
/* Piso ISR (CDD §4 Revalidación): 300s; hook de `site` revalida on-demand. */
export const revalidate = 300;

const BACKGROUND = "#0B0D10";
const FOREGROUND = "#F4F6F8";
const PRIMARY = "#FF6A2B";
const MUTED = "#A2ACB6";

export default async function Image() {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site" });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: 24,
          padding: 80,
          backgroundColor: BACKGROUND,
          color: FOREGROUND,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="56" height="56" viewBox="0 0 32 32" fill="none">
            <path
              d="M3 5h6.4l6.6 13.2L22.6 5H29L18.9 26.4a3.2 3.2 0 0 1-5.8 0L3 5Z"
              fill={PRIMARY}
            />
          </svg>
          <span style={{ fontSize: 40, fontWeight: 700 }}>{site.nombre}</span>
        </div>
        <span style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{site.seo.ogClaim}</span>
        <span style={{ fontSize: 28, color: MUTED }}>{site.direccion}</span>
      </div>
    ),
    size,
  );
}
