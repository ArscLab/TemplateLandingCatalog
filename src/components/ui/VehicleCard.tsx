import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { formatKm } from "@/lib/format";
import { estadoLabels, transmisionLabels, type Vehiculo } from "@/content/vehiculos";

type VehicleCardProps = {
  vehiculo: Vehiculo;
};

/* CMP-13 (mínimo) — VehicleCard estructural: media + badge de estado + modelo/
   año + km/transmisión + precio. Toda la card es un único <a> al detalle
   (versión final con hover lift/ANM-03 en el prompt 13). */
export function VehicleCard({ vehiculo }: VehicleCardProps) {
  const media = vehiculo.galeria[0];

  return (
    <Link
      href={`/vehiculos/${vehiculo.slug}`}
      aria-label={`Ver ${vehiculo.modelo} ${vehiculo.anio}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow duration-base hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
