import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  catalogoDestacadoTitulo,
  catalogoDestacadoLink,
  catalogoDestacadoVacio,
  catalogoChipTodos,
  catalogoChipDisponibles,
} from "@/content/vehiculos";
import { marcas } from "@/content/marcas";
import { getDestacados } from "@/lib/vehiculos";
import { Button } from "@/components/ui/Button";
import { VehicleCard } from "@/components/ui/VehicleCard";

/* SEC-03 — Catálogo destacado. Chips de filtro rápido son estáticos (sin
   handler): la interacción real y el VehicleCard final (CMP-13) llegan en el
   prompt 13. Grid 1/2/3 columnas. */
export function FeaturedCatalog() {
  const destacados = getDestacados();

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-h2 text-foreground">{catalogoDestacadoTitulo}</h2>
        <Link
          href="/vehiculos"
          className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-primary transition-colors duration-base hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {catalogoDestacadoLink}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        <Button type="button" size="sm" variant="primary" className="shrink-0 rounded-full">
          {catalogoChipTodos}
        </Button>
        <Button type="button" size="sm" variant="secondary" className="shrink-0 rounded-full">
          {catalogoChipDisponibles}
        </Button>
        {marcas.map((m) => (
          <Button key={m.id} type="button" size="sm" variant="secondary" className="shrink-0 rounded-full">
            {m.nombre}
          </Button>
        ))}
      </div>

      {destacados.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destacados.map((vehiculo) => (
            <VehicleCard key={vehiculo.id} vehiculo={vehiculo} />
          ))}
        </div>
      ) : (
        <p className="mt-8 text-base text-muted-foreground">{catalogoDestacadoVacio}</p>
      )}
    </section>
  );
}
