import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export type SkeletonVariant = "card" | "text" | "image";

export type SkeletonProps = ComponentPropsWithoutRef<"div"> & {
  variant?: SkeletonVariant;
};

const variantClasses: Record<SkeletonVariant, string> = {
  card: "h-48 w-full rounded-lg",
  text: "h-4 w-full rounded",
  image: "aspect-video w-full rounded-lg",
};

/* CMP-06 — Skeleton de carga (ANM-11). Placeholder con shimmer por `animate-pulse`
   (opacidad, propiedad de compositor — nunca layout). `motion-safe:` lo apaga bajo
   prefers-reduced-motion: el placeholder queda estático. aria-hidden: es puramente
   visual. */
export function Skeleton({ variant = "text", className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("bg-muted motion-safe:animate-pulse", variantClasses[variant], className)}
      {...props}
    />
  );
}
