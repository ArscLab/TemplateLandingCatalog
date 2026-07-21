import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export type CardPadding = "sm" | "base";

export type CardProps = ComponentPropsWithoutRef<"div"> & {
  interactive?: boolean;
  padding?: CardPadding;
};

const paddingClasses: Record<CardPadding, string> = {
  sm: "p-4",
  base: "p-6",
};

/* CMP-12 — Card base. `interactive` habilita el realce de sombra en hover
   (para cards clicables, p.ej. VehicleCard). */
export function Card({ interactive = false, padding = "base", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card text-card-foreground shadow-sm transition-shadow duration-base",
        paddingClasses[padding],
        interactive && "hover:shadow-md",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("flex flex-col gap-1.5 pb-4", className)} {...props} />;
}

export function CardBody({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("flex flex-col gap-2", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("flex items-center gap-3 pt-4", className)} {...props} />;
}
