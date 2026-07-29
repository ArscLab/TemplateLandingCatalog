import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatKm } from "@/lib/format";
import { estadoLabels, transmisionLabels, type Vehiculo } from "@/content/vehiculos";

/* Pick en vez de `Vehiculo` completo: esta card la consumen tanto bloques ya
   migrados a Payload (FeaturedCatalog) como rutas aún no migradas (/vehiculos,
   Related — content/vehiculos.ts), y el único campo que difiere de forma
   incompatible entre ambas fuentes es `marca` (string vs relación poblada),
   que esta card ni siquiera renderiza. */
type VehicleCardProps = {
  vehiculo: Pick<
    Vehiculo,
    "slug" | "modelo" | "anio" | "precio" | "kilometraje" | "transmision" | "estado" | "galeria"
  >;
};

/* CMP-13 — VehicleCard (final). Media (VehicleRender 4:3) con el badge de estado
   superpuesto → cuerpo (modelo+año, km·transmisión) → footer (PriceTag +
   chevron). Toda la card es un ÚNICO <a> al detalle (aria-label "Ver {modelo}
   {año}"); el chevron es decorativo. Interacción por CSS (server-first): hover
   eleva -4px + shadow-md (ANM-03) y focus-visible marca toda la card con ring;
   la traslación va bajo motion-safe (respeta prefers-reduced-motion). Estado
   "vendido": overlay sutil sobre la media + badge "Vendido". */
export function VehicleCard({ vehiculo }: VehicleCardProps) {
  const media = vehiculo.galeria[0];
  const vendido = vehiculo.estado === "vendido";

  return (
    <Link
      href={`/vehiculos/${vehiculo.slug}`}
      aria-label={`Ver ${vehiculo.modelo} ${vehiculo.anio}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-base hover:border-input hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1"
    >
      <div className="relative">
        {media && (
          <VehicleRender
            carroceria={media.carroceria}
            color={media.color}
            seed={media.seed}
            alt={media.alt}
            className="rounded-none border-0"
          />
        )}
        {vendido && (
          <div aria-hidden="true" className="absolute inset-0 bg-background/50" />
        )}
        <Badge variant={vehiculo.estado} className="absolute left-3 top-3">
          {estadoLabels[vehiculo.estado]}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-h3 text-foreground">
          {vehiculo.modelo} {vehiculo.anio}
        </h3>
        <p className="text-sm text-muted-foreground">
          {formatKm(vehiculo.kilometraje)} · {transmisionLabels[vehiculo.transmision]}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border p-4 pt-3">
        <PriceTag precio={vehiculo.precio} size="h3" />
        <ChevronRight
          className="h-5 w-5 text-muted-foreground transition-transform duration-base group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

/* Placeholder de carga con la misma estructura que VehicleCard (paridad Fase 2:
   cuando el catálogo consulte Payload, Suspense muestra este skeleton). */
export function VehicleCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <Skeleton variant="image" className="aspect-[4/3] rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton variant="text" className="h-6 w-2/3" />
        <Skeleton variant="text" className="h-4 w-1/2" />
      </div>
      <div className="flex items-center justify-between border-t border-border p-4 pt-3">
        <Skeleton variant="text" className="h-6 w-24" />
        <Skeleton variant="text" className="h-5 w-5 rounded-full" />
      </div>
    </div>
  );
}
