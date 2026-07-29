import Link from "next/link";
import type { Metadata } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { filterVehiculos } from "@/lib/vehiculos";
import { VehicleCard } from "@/components/ui/VehicleCard";
import { FilterSidebar, FilterDrawer } from "@/components/ui/FilterSidebar";
import { SortSelect } from "@/components/ui/SortSelect";
import { ResultsCount } from "@/components/ui/ResultsCount";
import { Button } from "@/components/ui/Button";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `vehiculos`/`marcas` revalida
   on-demand al publicar. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site" });

  return {
    title: site.seo.metaCatalogoTitulo, // TXT-112
    description: site.seo.metaCatalogoDescripcion, // TXT-113
    alternates: { canonical: "/vehiculos" },
    openGraph: {
      title: site.seo.metaCatalogoTitulo,
      description: site.seo.metaCatalogoDescripcion,
      siteName: site.nombre,
      type: "website",
    },
  };
}

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/* Parsea un parámetro numérico de rango (anioMin/anioMax/precioMin/precioMax).
   Los emiten tanto el QuickSearch (CMP-14) como el FilterSidebar (CMP-15).
   Ignora valores vacíos o no numéricos. */
function toNumber(value: string | string[] | undefined): number | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/* SEC-09 — Catálogo /vehiculos. RSC server-first: consulta Payload (lista
   publicada + uiLabels + marcas + sectionHeadings), parsea los searchParams de
   la URL (escritos por el FilterSidebar client vía router.replace), filtra con
   `filterVehiculos` y re-renderiza. El estado de filtros vive en la URL →
   compartible e indexable (mitiga R5). Layout: sidebar sticky en desktop, drawer
   en mobile; el contador (aria-live) coincide siempre con las cards mostradas.
   `marca` en los docs de Payload es una relación (id o `Marca` poblada); se
   normaliza a `codigo` (la misma clave de negocio que usa el querystring y
   `content/marcas`) antes de pasarla a `filterVehiculos`, que no cambia de
   lógica — sólo deja de leer el fixture global y recibe la lista por parámetro. */
export default async function VehiculosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const sp = await searchParams;
  const payload = await getPayload({ config });

  const [lista, uiLabels, marcasResult, headings] = await Promise.all([
    payload.find({
      collection: "vehiculos",
      where: { _status: { equals: "published" } },
      sort: "order",
      limit: 1000,
    }),
    payload.findGlobal({ slug: "uiLabels" }),
    payload.find({ collection: "marcas", sort: "order", limit: 100 }),
    payload.findGlobal({ slug: "sectionHeadings" }),
  ]);

  const codigoPorMarcaId = new Map(marcasResult.docs.map((m) => [m.id, m.codigo]));
  const vehiculosFiltrables = lista.docs.map((v) => ({
    ...v,
    marca: typeof v.marca === "object" ? v.marca.codigo : (codigoPorMarcaId.get(v.marca) ?? String(v.marca)),
  }));

  const marcaSel = toArray(sp.marca);
  const estadoSel = toArray(sp.estado);
  const transmisionSel = toArray(sp.transmision);
  const orden = typeof sp.orden === "string" ? sp.orden : undefined;
  const anioMin = toNumber(sp.anioMin);
  const anioMax = toNumber(sp.anioMax);
  const precioMin = toNumber(sp.precioMin);
  const precioMax = toNumber(sp.precioMax);

  const resultados = filterVehiculos(vehiculosFiltrables, {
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
        <h1 className="text-h1 text-foreground">{headings.catalogoTitulo}</h1>
        <ResultsCount texto={uiLabels.catalogoContador.replace("{n}", String(resultados.length))} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <FilterSidebar className="lg:col-span-3" />

        <div className="flex flex-col gap-6 lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FilterDrawer />
            <SortSelect />
          </div>

          {resultados.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {resultados.map((vehiculo) => (
                <VehicleCard key={vehiculo.id} vehiculo={vehiculo} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-card p-6">
              <p className="text-base text-muted-foreground">{uiLabels.catalogoFiltroVacio}</p>
              <Button asChild variant="secondary" size="sm">
                <Link href="/vehiculos">{uiLabels.catalogoLimpiarFiltros}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
