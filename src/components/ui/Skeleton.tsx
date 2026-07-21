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

/* CMP-06 — Skeleton de carga (ANM-11 shimmer se conecta en un paso posterior;
   por ahora animate-pulse). aria-hidden: es placeholder puramente visual. */
export function Skeleton({ variant = "text", className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse bg-muted", variantClasses[variant], className)}
      {...props}
    />
  );
}
