import type { Vehiculo } from "@/payload-types";
import { VehicleCard } from "@/components/ui/VehicleCard";

/* SEC-12 — Related. Hasta 3 vehículos relacionados al actual (misma marca o
   precio cercano, excluyendo el vigente), resueltos por `[slug]/page.tsx` vía
   Payload. RSC puro. Si no hay relacionados, no renderiza nada. */
export function Related({ relacionados, titulo }: { relacionados: Vehiculo[]; titulo: string }) {
  if (relacionados.length === 0) return null;

  return (
    <section aria-labelledby="relacionados-titulo" className="mt-16 flex flex-col gap-6">
      <h2 id="relacionados-titulo" className="text-h2 text-foreground">
        {titulo}
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {relacionados.map((v) => (
          <VehicleCard key={v.id} vehiculo={v} />
        ))}
      </div>
    </section>
  );
}
