import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { hashSeed } from "@/lib/assets/seed";

export type Carroceria = "sedan" | "suv" | "hatchback" | "pickup" | "coupe";

type VehicleRenderProps = {
  carroceria: Carroceria;
  /** Color de la carrocería. Llega como DATO (hex de galeria[i].color) y se
   *  pasa como atributo SVG `fill`/`stroke`, nunca como className. */
  color: string;
  seed: string;
  alt: string;
  className?: string;
  /** Reservado para Fase 2 (uploads reales con next/image). Hoy no se usa. */
  priority?: boolean;
};

/* AST-05 (CLAVE, R2) — Render vectorial de un vehículo por {carroceria, color,
   seed}. Cero raster/stock/CDN: silueta SVG determinista. Cada carrocería tiene
   una silueta lateral reconocible; `color` pinta la chapa; `seed` varía detalles
   menores (rayos de llanta). El wrapper fija relación 4:3 (viewBox 400×300 +
   width/height intrínsecos) → CLS 0. role="img" + aria-label={alt}.

   Los literales hex de abajo son atributos SVG pictóricos (cristal, neumático,
   llanta, luces, sombra), NO colores de className: por eso quedan fuera del
   contrato de tokens. La chapa (`color`) es dato del vehículo. */

// Colores pictóricos fijos (funcionan en ambos temas: son piezas del objeto).
const GLASS = "#0e1726";
const GLASS_HI = "#8fb4d6";
const TIRE = "#17191d";
const RIM = "#c9ced4";
const RIM_RING = "#878d96";
const HUB = "#2b3138";
const HEADLIGHT = "#f2f5f8";
const TAILLIGHT = "#e0492e";

type Silhouette = {
  body: string[]; // siluetas rellenadas con la chapa (color)
  glass: string[]; // cristales
  pillars: { x: number; w: number; y1: number; y2: number }[];
  bedInner?: string; // caja abierta (pickup)
  wheels: { r: number; rear: number; front: number };
  head: { x: number; y: number };
  tail: { x: number; y: number };
  beltY: number;
  doors: number[]; // x de líneas de puerta
};

const FLOOR = 252;

const SILHOUETTES: Record<Carroceria, Silhouette> = {
  sedan: {
    body: [
      "M48 208 V178 Q48 172 55 171 L300 171 Q352 174 356 190 V208 Z",
      "M118 171 L150 143 L250 143 L292 171 Z",
    ],
    glass: ["M126 169 L156 149 L246 149 L284 169 Z"],
    pillars: [{ x: 198, w: 5, y1: 149, y2: 169 }],
    wheels: { r: 30, rear: 112, front: 298 },
    head: { x: 346, y: 180 },
    tail: { x: 50, y: 180 },
    beltY: 169,
    doors: [150, 210],
  },
  suv: {
    body: [
      "M44 212 V166 Q44 160 51 159 L318 159 Q356 162 360 178 V212 Z",
      "M104 159 L118 124 L320 124 L336 159 Z",
    ],
    glass: ["M112 157 L126 130 L314 130 L328 157 Z"],
    pillars: [
      { x: 176, w: 5, y1: 130, y2: 157 },
      { x: 250, w: 5, y1: 130, y2: 157 },
    ],
    wheels: { r: 36, rear: 110, front: 304 },
    head: { x: 350, y: 168 },
    tail: { x: 48, y: 168 },
    beltY: 157,
    doors: [148, 214, 282],
  },
  hatchback: {
    body: [
      "M58 208 V176 Q58 170 65 169 L300 169 Q344 172 348 186 V208 Z",
      "M92 169 L150 141 L248 141 L292 169 Z",
    ],
    glass: ["M100 167 L153 147 L244 147 L284 167 Z"],
    pillars: [{ x: 190, w: 5, y1: 147, y2: 167 }],
    wheels: { r: 29, rear: 116, front: 292 },
    head: { x: 340, y: 178 },
    tail: { x: 60, y: 177 },
    beltY: 167,
    doors: [148, 208],
  },
  pickup: {
    body: [
      "M46 214 V172 L232 172 L250 136 L318 136 L332 172 L360 176 V214 Z",
    ],
    glass: ["M252 170 L263 141 L311 141 L322 170 Z"],
    pillars: [{ x: 287, w: 5, y1: 141, y2: 170 }],
    bedInner: "M56 178 L226 178 L220 208 L62 208 Z",
    wheels: { r: 33, rear: 104, front: 300 },
    head: { x: 351, y: 184 },
    tail: { x: 48, y: 180 },
    beltY: 172,
    doors: [286],
  },
  coupe: {
    body: [
      "M52 206 V180 Q52 174 59 173 L302 173 Q352 176 356 190 V206 Z",
      "M120 173 Q152 142 212 142 Q282 143 300 173 Z",
    ],
    glass: ["M132 171 Q160 151 212 151 Q268 152 286 171 Z"],
    pillars: [],
    wheels: { r: 31, rear: 118, front: 300 },
    head: { x: 346, y: 182 },
    tail: { x: 54, y: 183 },
    beltY: 171,
    doors: [206],
  },
};

function Wheel({
  cx,
  cy,
  r,
  spokes,
  color,
  uid,
}: {
  cx: number;
  cy: number;
  r: number;
  spokes: number;
  color: string;
  uid: string;
}): ReactNode {
  const rimR = r * 0.5;
  const spokeEls: ReactNode[] = [];
  for (let i = 0; i < spokes; i++) {
    const a = (Math.PI * 2 * i) / spokes;
    spokeEls.push(
      <line
        key={`${uid}-sp-${i}`}
        x1={cx}
        y1={cy}
        x2={cx + Math.cos(a) * rimR}
        y2={cy + Math.sin(a) * rimR}
        stroke={RIM_RING}
        strokeWidth={2}
      />,
    );
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={TIRE} />
      <circle cx={cx} cy={cy} r={rimR} fill={RIM} />
      {spokeEls}
      <circle cx={cx} cy={cy} r={rimR} fill="none" stroke={RIM_RING} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={r * 0.15} fill={HUB} />
      {/* Guardabarros: cubre la parte alta del neumático → llanta calzada. */}
      <path
        d={`M${cx - r - 3} ${cy} A ${r + 3} ${r + 3} 0 0 1 ${cx + r + 3} ${cy}`}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
      />
    </g>
  );
}

export function VehicleRender({
  carroceria,
  color,
  seed,
  alt,
  className,
}: VehicleRenderProps) {
  const s = SILHOUETTES[carroceria];
  const h = hashSeed(seed);
  const uid = `veh-${h.toString(36)}`;
  const spokes = 5 + (h % 3); // 5..7 rayos, determinista por seed
  const cy = FLOOR - s.wheels.r;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card",
        className,
      )}
    >
      <svg
        viewBox="0 0 400 300"
        width={400}
        height={300}
        role="img"
        aria-label={alt}
        className="block h-auto w-full"
      >
        <defs>
          {/* Reflejo metálico (AST-06): highlight arriba + sombra abajo. */}
          <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="24%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.30" />
          </linearGradient>
          {/* Piso de estudio. */}
          <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--muted)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--muted)" stopOpacity="0.65" />
          </linearGradient>
          {/* Sombra de contacto difusa. */}
          <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.38" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          {/* Recorte a la silueta para el reflejo metálico. */}
          <clipPath id={`${uid}-clip`}>
            {s.body.map((d, i) => (
              <path key={`${uid}-clip-${i}`} d={d} />
            ))}
          </clipPath>
        </defs>

        {/* Piso + sombra. */}
        <rect x="0" y="210" width="400" height="90" fill={`url(#${uid}-floor)`} />
        <ellipse cx="200" cy={FLOOR + 6} rx="168" ry="16" fill={`url(#${uid}-shadow)`} />

        {/* Chapa (color = dato del vehículo). */}
        <g>
          {s.body.map((d, i) => (
            <path key={`${uid}-body-${i}`} d={d} fill={color} />
          ))}
        </g>

        {/* Caja abierta de la pickup. */}
        {s.bedInner && <path d={s.bedInner} fill="#0b0f14" fillOpacity={0.55} />}

        {/* Reflejo metálico recortado a la silueta. */}
        <rect
          x="0"
          y="110"
          width="400"
          height="120"
          fill={`url(#${uid}-sheen)`}
          clipPath={`url(#${uid}-clip)`}
        />

        {/* Línea de cintura (definición lateral). */}
        <line
          x1="60"
          y1={s.beltY + 12}
          x2="348"
          y2={s.beltY + 12}
          stroke="#000000"
          strokeOpacity={0.12}
          strokeWidth={2}
        />

        {/* Líneas de puerta. */}
        {s.doors.map((x, i) => (
          <line
            key={`${uid}-door-${i}`}
            x1={x}
            y1={s.beltY + 2}
            x2={x}
            y2={FLOOR - s.wheels.r - 6}
            stroke="#000000"
            strokeOpacity={0.14}
            strokeWidth={1.5}
          />
        ))}

        {/* Cristales + pilares. */}
        <g>
          {s.glass.map((d, i) => (
            <path key={`${uid}-glass-${i}`} d={d} fill={GLASS} fillOpacity={0.82} />
          ))}
          {s.glass.map((d, i) => (
            <path
              key={`${uid}-glasshi-${i}`}
              d={d}
              fill="none"
              stroke={GLASS_HI}
              strokeOpacity={0.35}
              strokeWidth={1.5}
            />
          ))}
          {s.pillars.map((p, i) => (
            <rect
              key={`${uid}-pillar-${i}`}
              x={p.x - p.w / 2}
              y={p.y1}
              width={p.w}
              height={p.y2 - p.y1}
              fill={color}
            />
          ))}
        </g>

        {/* Luces. */}
        <rect x={s.head.x} y={s.head.y} width="8" height="7" rx="2" fill={HEADLIGHT} />
        <rect x={s.tail.x} y={s.tail.y} width="7" height="8" rx="2" fill={TAILLIGHT} />

        {/* Ruedas (con guardabarros del color de la chapa). */}
        <Wheel cx={s.wheels.rear} cy={cy} r={s.wheels.r} spokes={spokes} color={color} uid={`${uid}-r`} />
        <Wheel cx={s.wheels.front} cy={cy} r={s.wheels.r} spokes={spokes} color={color} uid={`${uid}-f`} />
      </svg>
    </div>
  );
}
