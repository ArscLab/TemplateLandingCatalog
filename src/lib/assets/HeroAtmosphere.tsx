import { cn } from "@/lib/utils";

type HeroAtmosphereProps = {
  className?: string;
};

/* AST-02 — Fondo atmosférico del hero, 100% CSS/SVG (cero raster/CDN).
   Capas: gradiente radial grafito + grid en perspectiva (líneas con
   var(--border), opacidad decreciente hacia el horizonte) + viñeta.
   Es puramente decorativo → aria-hidden. Se posiciona absoluto detrás del
   contenido del hero (el contenedor padre debe ser `relative`). */

// Punto de fuga y horizonte del piso en perspectiva.
const HORIZON = 360;
const VANISH_X = 600;

// Líneas verticales que abren desde el punto de fuga hacia el borde inferior.
const verticals = Array.from({ length: 17 }, (_, i) => i - 8);

// Líneas horizontales del piso: más juntas cerca del horizonte (perspectiva).
const horizontals = Array.from({ length: 11 }, (_, i) => {
  const t = (i + 1) / 12; // 0..1
  const y = HORIZON + (800 - HORIZON) * (t * t); // densidad creciente hacia abajo
  return { y, opacity: 0.08 + t * 0.22 };
});

export function HeroAtmosphere({ className }: HeroAtmosphereProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      <defs>
        {/* Halo grafito superior. */}
        <radialGradient id="atm-halo" cx="50%" cy="18%" r="75%">
          <stop offset="0%" stopColor="var(--muted)" stopOpacity="0.9" />
          <stop offset="55%" stopColor="var(--background)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
        {/* Viñeta: oscurece los bordes hacia el color de fondo. */}
        <radialGradient id="atm-vignette" cx="50%" cy="45%" r="75%">
          <stop offset="55%" stopColor="var(--background)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0.85" />
        </radialGradient>
        {/* Desvanecido del grid hacia el horizonte. */}
        <linearGradient id="atm-grid-fade" x1="0" y1={HORIZON} x2="0" y2="800" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--border)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--border)" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Base + halo. */}
      <rect x="0" y="0" width="1200" height="800" fill="var(--background)" />
      <rect x="0" y="0" width="1200" height="800" fill="url(#atm-halo)" />

      {/* Grid en perspectiva (piso de estudio). */}
      <g stroke="url(#atm-grid-fade)" strokeWidth="1.25" fill="none">
        {verticals.map((i) => (
          <line
            key={`v-${i}`}
            x1={VANISH_X}
            y1={HORIZON}
            x2={VANISH_X + i * 190}
            y2={800}
          />
        ))}
        {horizontals.map((h, idx) => (
          <line
            key={`h-${idx}`}
            x1="0"
            y1={h.y}
            x2="1200"
            y2={h.y}
            strokeOpacity={h.opacity}
          />
        ))}
      </g>

      {/* Viñeta al frente. */}
      <rect x="0" y="0" width="1200" height="800" fill="url(#atm-vignette)" />
    </svg>
  );
}
