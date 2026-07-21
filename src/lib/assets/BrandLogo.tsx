import { cn } from "@/lib/utils";
import { hashSeed } from "@/lib/assets/seed";

type BrandLogoProps = {
  seed: string;
  nombre: string;
  className?: string;
};

/* AST-07 — Logo de marca por código: wordmark tipográfico NEUTRO (no reproduce
   logotipos registrados). La inicial va destacada en un badge cuyo color deriva
   determinísticamente de `seed`; el resto es el nombre en versalitas espaciadas.
   Paleta de CLASES fijas (sin literales hex). Mismo seed → mismo resultado. */
const badgePalette = [
  "bg-primary text-primary-foreground",
  "bg-accent text-accent-foreground",
  "bg-foreground text-background",
  "bg-secondary text-secondary-foreground",
] as const;

export function BrandLogo({ seed, nombre, className }: BrandLogoProps) {
  const badge = badgePalette[hashSeed(seed) % badgePalette.length] ?? badgePalette[0];
  const inicial = (nombre[0] ?? "").toUpperCase();
  const resto = nombre.slice(1);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-card-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-sm text-sm font-bold",
          badge,
        )}
      >
        {inicial}
      </span>
      <span className="text-sm font-semibold uppercase tracking-wider">
        <span className="text-foreground">{inicial}</span>
        <span className="text-muted-foreground">{resto}</span>
      </span>
    </span>
  );
}
