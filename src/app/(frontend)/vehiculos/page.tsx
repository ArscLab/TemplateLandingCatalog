import Link from "next/link";
import {
  catalogoTitulo,
  catalogoContador,
  catalogoOrdenLabel,
  catalogoOrdenOpciones,
  catalogoFiltroVacio,
  catalogoLimpiarFiltros,
  catalogoFiltroLabels,
  estadoLabels,
  transmisionLabels,
} from "@/content/vehiculos";
import { marcas } from "@/content/marcas";
import { filterVehiculos } from "@/lib/vehiculos";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/* Parsea un parámetro numérico de rango (anioMin/anioMax/precioMin/precioMax)
   provenientes del QuickSearch (CMP-14). Ignora valores vacíos o no numéricos. */
function toNumber(value: string | string[] | undefined): number | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

function toURLSearchParams(sp: SearchParamsRecord): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) params.append(key, v);
    } else {
      params.append(key, value);
    }
  }
  return params;
}

/* SEC-09 — FilterSidebar estructural: cada opción es un <a> que togglea su
   valor en la URL (server-render, sin client-state). El CMP-15 real —
   fieldset/checkboxes, aria-live del contador— llega en el prompt 16. */
function buildToggleHref(sp: SearchParamsRecord, key: string, value: string): string {
  const params = toURLSearchParams(sp);
  const actuales = params.getAll(key);
  params.delete(key);
  const siguientes = actuales.includes(value)
    ? actuales.filter((v) => v !== value)
    : [...actuales, value];
  for (const v of siguientes) params.append(key, v);
  const qs = params.toString();
  return qs ? `/vehiculos?${qs}` : "/vehiculos";
}

function buildOrdenHref(sp: SearchParamsRecord, orden: string): string {
  const params = toURLSearchParams(sp);
  params.set("orden", orden);
  return `/vehiculos?${params.toString()}`;
}

const opcionLinkCls =
  "inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function FiltroGrupo({
  titulo,
  opciones,
  paramKey,
  seleccionados,
  sp,
}: {
  titulo: string;
  opciones: { value: string; label: string }[];
  paramKey: string;
  seleccionados: string[];
  sp: SearchParamsRecord;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-foreground">{titulo}</h2>
      <ul className="flex flex-col gap-1">
        {opciones.map((opcion) => {
          const activo = seleccionados.includes(opcion.value);
          return (
            <li key={opcion.value}>
              <Link
                href={buildToggleHref(sp, paramKey, opcion.value)}
                className={cn(opcionLinkCls, activo ? "font-medium text-primary" : "text-muted-foreground")}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 rounded-sm border",
                    activo ? "border-primary bg-primary" : "border-input bg-background",
                  )}
                />
                {opcion.label}
                <span className="sr-only">{activo ? " (filtro activo)" : ""}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default async function VehiculosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const sp = await searchParams;

  const marcaSel = toArray(sp.marca);
  const estadoSel = toArray(sp.estado);
  const transmisionSel = toArray(sp.transmision);
  const orden = typeof sp.orden === "string" ? sp.orden : undefined;
  // Rangos de año/precio del QuickSearch (CMP-14). El FilterSidebar visual con
  // estos controles llega en el prompt 16; acá se honran los params de la URL.
  const anioMin = toNumber(sp.anioMin);
  const anioMax = toNumber(sp.anioMax);
  const precioMin = toNumber(sp.precioMin);
  const precioMax = toNumber(sp.precioMax);

  const resultados = filterVehiculos({
    ...(marcaSel.length > 0 ? { marca: marcaSel } : {}),
    ...(estadoSel.length > 0 ? { estado: estadoSel } : {}),
    ...(transmisionSel.length > 0 ? { transmision: transmisionSel } : {}),
    ...(anioMin !== undefined ? { anioMin } : {}),
    ...(anioMax !== undefined ? { anioMax } : {}),
    ...(precioMin !== undefined ? { precioMin } : {}),
    ...(precioMax !== undefined ? { precioMax } : {}),
    ...(orden ? { orden } : {}),
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-foreground">{catalogoTitulo}</h1>
        <p className="text-base text-muted-foreground" aria-live="polite">
          {catalogoContador(resultados.length)}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="flex flex-col gap-8 lg:col-span-3">
          <FiltroGrupo
            titulo={catalogoFiltroLabels.marca}
            opciones={marcas.map((m) => ({ value: m.id, label: m.nombre }))}
            paramKey="marca"
            seleccionados={marcaSel}
            sp={sp}
          />
          <FiltroGrupo
            titulo={catalogoFiltroLabels.estado}
            opciones={Object.entries(estadoLabels).map(([value, label]) => ({ value, label }))}
            paramKey="estado"
            seleccionados={estadoSel}
            sp={sp}
          />
          <FiltroGrupo
            titulo={catalogoFiltroLabels.transmision}
            opciones={Object.entries(transmisionLabels).map(([value, label]) => ({ value, label }))}
            paramKey="transmision"
            seleccionados={transmisionSel}
            sp={sp}
          />
          <Button asChild variant="secondary" size="sm" className="w-fit">
            <Link href="/vehiculos">{catalogoLimpiarFiltros}</Link>
          </Button>
        </aside>

        <div className="flex flex-col gap-6 lg:col-span-9">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">{catalogoOrdenLabel}</span>
            {catalogoOrdenOpciones.map((opcion) => (
              <Link
                key={opcion.value}
                href={buildOrdenHref(sp, opcion.value)}
                className={cn(
                  "rounded-full border px-3 py-1 transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  orden === opcion.value
                    ? "border-primary bg-primary/15 font-medium text-primary"
                    : "border-border text-muted-foreground",
                )}
              >
                {opcion.label}
              </Link>
            ))}
          </div>

          {resultados.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {resultados.map((vehiculo) => (
                <VehicleCard key={vehiculo.id} vehiculo={vehiculo} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
              <p className="text-base text-muted-foreground">{catalogoFiltroVacio}</p>
              <Button asChild variant="secondary" size="sm">
                <Link href="/vehiculos">{catalogoLimpiarFiltros}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
