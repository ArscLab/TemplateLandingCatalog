import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { notFound } from "next/navigation";
import { estadoLabels, transmisionLabels } from "@/content/vehiculos";
import { marcas } from "@/content/marcas";
import { metaDetalleTitulo, metaDetalleDescripcion, site } from "@/content/site";
import { getVehiculoBySlug, getAllSlugs } from "@/lib/vehiculos";
import { jsonLdVehicle, toJsonLdScript } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { Gallery } from "@/components/ui/Gallery";
import { SpecList } from "@/components/ui/SpecList";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Related } from "@/components/blocks/Related";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

function marcaNombreDe(vehiculo: { marca: string }): string {
  return marcas.find((m) => m.id === vehiculo.marca)?.nombre ?? vehiculo.marca;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehiculo = getVehiculoBySlug(slug);
  if (!vehiculo) return {};

  const titulo = metaDetalleTitulo(vehiculo.modelo, vehiculo.anio); // TXT-114
  const descripcion = metaDetalleDescripcion(
    vehiculo.modelo,
    vehiculo.anio,
    new Intl.NumberFormat("es-MX").format(vehiculo.kilometraje),
    transmisionLabels[vehiculo.transmision],
  ); // TXT-115

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/vehiculos/${vehiculo.slug}` },
    openGraph: {
      title: titulo,
      description: descripcion,
      siteName: site.nombre,
      type: "website",
    },
  };
}

/* SEC-10/11/12 — detalle del vehículo (skin final). Galería inmersiva (CMP-16,
   teclado/thumbs/swipe, CLS 0), ficha con SpecList (CMP-18) + PriceTag + Badge +
   WhatsAppButton (CMP-17, inline + flotante) y relacionados (SEC-12). Desktop:
   galería ~60% izquierda + ficha sticky derecha. Vendido → badge + CTA TXT-099
   (lo resuelve WhatsAppButton según el estado). */
export default async function VehiculoDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehiculo = getVehiculoBySlug(slug);
  if (!vehiculo) notFound();

  const marcaNombre = marcaNombreDe(vehiculo);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      {/* JSON-LD Vehicle+Offer: dato propio (content/vehiculos + marcas), nunca
          input de usuario, pero igual pasa por DOMPurify (ARQUITECTURA.md §5
          regla 6) antes del sink de HTML crudo — defensa en profundidad además
          del escape de "<" que ya hace toJsonLdScript. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(toJsonLdScript(jsonLdVehicle(vehiculo, marcaNombre)), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) }}
      />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* SEC-10 — galería. */}
        <div className="lg:col-span-7">
          <Gallery galeria={vehiculo.galeria} />
        </div>

        {/* SEC-11 — ficha técnica + CTA WhatsApp (sticky en desktop). */}
        <div className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-3">
            <Badge variant={vehiculo.estado} className="w-fit">
              {estadoLabels[vehiculo.estado]}
            </Badge>
            <h1 className="text-h1 text-foreground">
              {vehiculo.modelo} {vehiculo.anio}
            </h1>
            <PriceTag precio={vehiculo.precio} size="h3" />
          </div>

          <SpecList vehiculo={vehiculo} marcaNombre={marcaNombre} />

          <p className="text-base text-muted-foreground">{vehiculo.descripcion}</p>

          <WhatsAppButton vehiculo={vehiculo} />
        </div>
      </div>

      {/* SEC-12 — relacionados. */}
      <Related vehiculo={vehiculo} />
    </div>
  );
}
