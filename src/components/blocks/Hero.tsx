import Link from "next/link";
import { hero, quickSearchLabels } from "@/content/hero";
import { marcas } from "@/content/marcas";
import { getVehiculoBySlug } from "@/lib/vehiculos";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { HeroAtmosphere } from "@/lib/assets/HeroAtmosphere";

const selectClasses =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const anios = Array.from({ length: 2026 - 1990 + 1 }, (_, i) => 2026 - i);
const rangosPrecio = [
  { value: "bajo", label: "Hasta $250,000" },
  { value: "medio", label: "$250,000 – $400,000" },
  { value: "alto", label: "Más de $400,000" },
];

/* SEC-01 — Hero. QuickSearch acá es un placeholder estático (3 campos + botón,
   sin submit real): la versión funcional (CMP-14, navega a /vehiculos?...) llega
   en el prompt 12. Mobile: apilado. md+: buscador en fila. lg+: 55/45 con el
   render del vehículo destacado a la derecha sobre HeroAtmosphere. */
export function Hero() {
  const destacado = getVehiculoBySlug(hero.vehiculoDestacadoSlug);
  const media = destacado?.galeria[0];

  return (
    <section className="relative overflow-hidden border-b border-border">
      <HeroAtmosphere />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 md:grid-cols-12 md:gap-8 md:px-8 md:py-24">
        <div className="flex flex-col gap-6 md:col-span-7">
          <Badge variant="anuncio" className="w-fit">
            {hero.badge}
          </Badge>
          <h1 className="text-h1-fluid text-foreground">{hero.headline}</h1>
          <p className="max-w-xl text-lg text-muted-foreground">{hero.subheadline}</p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/vehiculos">{hero.ctaPrimario}</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="#como-funciona">{hero.ctaSecundario}</Link>
            </Button>
          </div>

          <div className="mt-2 flex flex-col gap-3 rounded-lg border border-border bg-card/80 p-4 backdrop-blur sm:flex-row sm:items-end sm:gap-3 sm:p-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="quicksearch-marca" className="text-xs font-medium text-muted-foreground">
                {quickSearchLabels.marca}
              </label>
              <select id="quicksearch-marca" name="marca" defaultValue="" className={selectClasses}>
                <option value="">{quickSearchLabels.marca}</option>
                {marcas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="quicksearch-anio" className="text-xs font-medium text-muted-foreground">
                {quickSearchLabels.anio}
              </label>
              <select id="quicksearch-anio" name="anio" defaultValue="" className={selectClasses}>
                <option value="">{quickSearchLabels.anio}</option>
                {anios.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="quicksearch-precio" className="text-xs font-medium text-muted-foreground">
                {quickSearchLabels.precio}
              </label>
              <select id="quicksearch-precio" name="precio" defaultValue="" className={selectClasses}>
                <option value="">{quickSearchLabels.precio}</option>
                {rangosPrecio.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="button" className="sm:w-auto">
              {quickSearchLabels.boton}
            </Button>
          </div>
        </div>

        <div className="md:col-span-5">
          {media && (
            <VehicleRender
              carroceria={media.carroceria}
              color={media.color}
              seed={media.seed}
              alt={media.alt}
              className="mx-auto max-w-md shadow-lg md:max-w-none"
            />
          )}
        </div>
      </div>
    </section>
  );
}
