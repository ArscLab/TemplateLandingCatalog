import type { ComponentPropsWithoutRef } from "react";
import { formatPrecio } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PriceTagSize = "lg" | "h3";

export type PriceTagProps = ComponentPropsWithoutRef<"span"> & {
  precio: number;
  size?: PriceTagSize;
};

const sizeClasses: Record<PriceTagSize, string> = {
  lg: "text-lg font-semibold",
  h3: "text-h3",
};

/* CMP-19 — PriceTag. tabular-nums evita el "salto" de ancho al comparar precios
   en listas (grillas de catálogo). */
export function PriceTag({ precio, size = "lg", className, ...props }: PriceTagProps) {
  const formatted = formatPrecio(precio);
  return (
    <span
      aria-label={`Precio: ${formatted}`}
      className={cn("tabular-nums text-foreground", sizeClasses[size], className)}
      {...props}
    >
      {formatted}
    </span>
  );
}
