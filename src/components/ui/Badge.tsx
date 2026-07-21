import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "disponible" | "reservado" | "vendido" | "anuncio" | "neutro";

export type BadgeProps = ComponentPropsWithoutRef<"span"> & {
  variant: BadgeVariant;
};

const variantClasses: Record<BadgeVariant, { badge: string; dot: string }> = {
  disponible: { badge: "bg-success/15 text-success", dot: "bg-success" },
  reservado: { badge: "bg-warning/15 text-warning", dot: "bg-warning" },
  vendido: { badge: "bg-muted text-neutral-status", dot: "bg-neutral-status" },
  anuncio: { badge: "bg-primary/15 text-primary", dot: "bg-primary" },
  neutro: { badge: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
};

/* CMP-02 — Badge. El estado SIEMPRE se comunica por texto (children), el punto
   de color es refuerzo visual aria-hidden — nunca la única señal. */
export function Badge({ variant, className, children, ...props }: BadgeProps) {
  const { badge, dot } = variantClasses[variant];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium uppercase tracking-wide",
        badge,
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      {children}
    </span>
  );
}
