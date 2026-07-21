import { cn } from "@/lib/utils";
import { hashSeed, iniciales } from "@/lib/assets/seed";

type AvatarSize = "sm" | "md" | "lg";

type AvatarProps = {
  seed: string;
  nombre: string;
  size?: AvatarSize;
  className?: string;
};

/* AST-08 (= CMP-10 base) — Avatar por código: círculo con iniciales del nombre
   y color de fondo determinista por `seed` (hash → índice de paleta). Sin
   imágenes: cero raster/CDN. Mismo seed → mismo color siempre.
   Paleta de CLASES fijas (nunca literales hex): Tailwind las detecta al escanear. */
const palette = [
  "bg-primary text-primary-foreground",
  "bg-accent text-accent-foreground",
  "bg-success text-background",
  "bg-warning text-background",
  "bg-secondary text-secondary-foreground",
] as const;

const sizes: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function Avatar({ seed, nombre, size = "md", className }: AvatarProps) {
  const cls = palette[hashSeed(seed) % palette.length] ?? palette[0];
  return (
    <span
      role="img"
      aria-label={nombre}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold uppercase ring-1 ring-border",
        sizes[size],
        cls,
        className,
      )}
    >
      <span aria-hidden="true">{iniciales(nombre)}</span>
    </span>
  );
}
