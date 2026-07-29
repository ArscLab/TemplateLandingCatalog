import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { site, ogClaim } from "@/content/site";
import { getVehiculoBySlug, getAllSlugs } from "@/lib/vehiculos";
import { formatPrecio } from "@/lib/format";

/* AST-04 — OG del detalle: modelo+año+precio (LDD §10). Misma justificación de
   hex literales y fallback de fuente que la OG raíz — ver ese archivo. */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
/* Piso ISR (CDD §4 Revalidación): 300s — misma convención que el resto de
   (frontend), aunque esta ruta aún lee `content/vehiculos` (fixture, ver
   CLAUDE.md §Decisiones, fuera de alcance del grupo E). */
export const revalidate = 300;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

const BACKGROUND = "#0B0D10";
const FOREGROUND = "#F4F6F8";
const PRIMARY = "#FF6A2B";
const MUTED = "#A2ACB6";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehiculo = getVehiculoBySlug(slug);
  if (!vehiculo) notFound();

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
          gap: 20,
          padding: 80,
          backgroundColor: BACKGROUND,
          color: FOREGROUND,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
            <path
              d="M3 5h6.4l6.6 13.2L22.6 5H29L18.9 26.4a3.2 3.2 0 0 1-5.8 0L3 5Z"
              fill={PRIMARY}
            />
          </svg>
          <span style={{ fontSize: 28, color: MUTED }}>{site.nombre}</span>
        </div>
        <span style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.1 }}>
          {vehiculo.modelo} {vehiculo.anio}
        </span>
        <span style={{ fontSize: 44, fontWeight: 700, color: PRIMARY }}>
          {formatPrecio(vehiculo.precio)}
        </span>
        <span style={{ fontSize: 26, color: MUTED }}>{ogClaim}</span>
      </div>
    ),
    size,
  );
}
