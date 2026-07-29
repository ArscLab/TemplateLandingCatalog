import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Marca, Vehiculo } from "@/payload-types";
import { catalogoChipTodos, catalogoChipDisponibles } from "@/content/vehiculos";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { Stagger } from "@/components/ui/Stagger";

const chipClasses =
  "inline-flex shrink-0 items-center rounded-full border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors duration-base hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type FeaturedCatalogProps = {
  destacados: Vehiculo[];
  marcas: Marca[];
  titulo: string;
  link: string;
  vacio: string;
};

/* SEC-03 — Catálogo destacado. Encabezado + chips de filtro rápido (Todos /
   Disponibles / por marca) que enlazan al catálogo completo ya filtrado por
   URL (server-first, sin client-state). Grid 1/2/3 de VehicleCard revelado con
   stagger (ANM-02) al entrar en viewport. Estado vacío TXT-022. `m.codigo` es
   la clave de negocio 1:1 con el antiguo `content/marcas` `id`, ver nota
   QuickSearch.tsx (grupo A). */
export function FeaturedCatalog({ destacados, marcas, titulo, link, vacio }: FeaturedCatalogProps) {
  const chips = [
    { label: catalogoChipTodos, href: "/vehiculos" },
    { label: catalogoChipDisponibles, href: "/vehiculos?estado=disponible" },
    ...marcas.map((m) => ({ label: m.nombre, href: `/vehiculos?marca=${m.codigo}` })),
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-h2 text-foreground">{titulo}</h2>
        <Link
          href="/vehiculos"
          className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-primary transition-colors duration-base hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {link}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {chips.map((chip) => (
          <Link key={chip.href} href={chip.href} className={chipClasses}>
            {chip.label}
          </Link>
        ))}
      </div>

      {destacados.length > 0 ? (
        <Stagger
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          itemClassName="h-full"
        >
          {destacados.map((vehiculo) => (
            <VehicleCard key={vehiculo.id} vehiculo={vehiculo} />
          ))}
        </Stagger>
      ) : (
        <p className="mt-8 text-base text-muted-foreground">{vacio}</p>
      )}
    </section>
  );
}
