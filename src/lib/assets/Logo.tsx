import { cn } from "@/lib/utils";
import { site } from "@/content/site";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
};

/* AST-01 — Logo de la marca. Isotipo chevron "V" (vértice) + wordmark.
   El SVG usa `fill="currentColor"`: hereda el color del texto contenedor
   (pintá con `text-foreground`, `text-primary`, …). El nombre visible sale
   de `site.nombre` (TXT-120) para respetar el contrato CMS-Ready. */
export function Logo({ className, showWordmark = true }: LogoProps) {
  const wordmark = site.nombre.split(/\s+/)[0] ?? site.nombre; // "Vértice"

  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <svg
        viewBox="0 0 32 32"
        role="img"
        aria-label={site.nombre}
        className="h-8 w-8 shrink-0"
        fill="currentColor"
      >
        {/* Isotipo: chevron "V" con hueco interior (vértice apuntando abajo). */}
        <path d="M3 5h6.4l6.6 13.2L22.6 5H29L18.9 26.4a3.2 3.2 0 0 1-5.8 0L3 5Z" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight">{wordmark}</span>
      )}
    </span>
  );
}
