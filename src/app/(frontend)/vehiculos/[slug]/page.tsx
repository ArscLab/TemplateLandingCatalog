import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Vehiculo as VehiculoContent } from "@/content/vehiculos";
import { getVehiculoBySlug, getAllSlugs } from "@/lib/vehiculos";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { jsonLdVehicle, toJsonLdScript } from "@/lib/seo";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { Gallery } from "@/components/ui/Gallery";
import { SpecList } from "@/components/ui/SpecList";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Related } from "@/components/blocks/Related";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `vehiculos` revalida
   on-demand ('/vehiculos/[slug]', 'page') al publicar. */
export const revalidate = 300;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const res = await payload.find({
    collection: "vehiculos",
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
  });
  const vehiculo = res.docs[0];
  if (!vehiculo) return {};

  const [siteGlobal, uiLabels] = await Promise.all([
    payload.findGlobal({ slug: "site" }),
    payload.findGlobal({ slug: "uiLabels" }),
  ]);

  // Los patrones sembrados (site.seo.metaDetalle*) ya traen el " km" literal
  // pegado al token {km} (idéntico a la plantilla de Fase 1: `${km} km, ...`),
  // así que el reemplazo va con el número solo — usar formatKm (que agrega
  // "km" de nuevo) duplicaría el sufijo ("42,000 km km").
  const titulo = siteGlobal.seo.metaDetalleTitulo // TXT-114
    .replace("{modelo}", vehiculo.modelo)
    .replace("{anio}", String(vehiculo.anio));
  const descripcion = siteGlobal.seo.metaDetalleDescripcion // TXT-115
    .replace("{modelo}", vehiculo.modelo)
    .replace("{anio}", String(vehiculo.anio))
    .replace("{km}", new Intl.NumberFormat("es-MX").format(vehiculo.kilometraje))
    .replace("{transmision}", uiLabels.transmisionLabels[vehiculo.transmision]);

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/vehiculos/${vehiculo.slug}` },
    openGraph: {
      title: titulo,
      description: descripcion,
      siteName: siteGlobal.nombre,
      type: "website",
    },
  };
}

/* SEC-10/11/12 — detalle del vehículo (skin final). Galería inmersiva (CMP-16,
   teclado/thumbs/swipe, CLS 0), ficha con SpecList (CMP-18) + PriceTag + Badge +
   WhatsAppButton (CMP-17, inline + flotante) y relacionados (SEC-12). Desktop:
   galería ~60% izquierda + ficha sticky derecha. Vendido → badge + CTA TXT-099
   (lo resuelve WhatsAppButton según el estado).
   Prompt 11 (grupo E) migró `generateMetadata` de esta ruta a Payload (arriba)
   — el OBJETIVO/CONSULTAS LITERALES del prompt sólo enumeran esa función para
   el detalle, no `generateStaticParams` ni el `<script>` JSON-LD. Esos dos
   siguen leyendo `content/vehiculos` (via `getVehiculoBySlug`/`getAllSlugs`,
   sin cambios) — mismo criterio que `jsonLdDealer()` en la home, deliberadamente
   fuera de alcance de este paso (ver CLAUDE.md §Decisiones). El render visible
   (galería, ficha, WhatsApp, relacionados) sigue resolviendo contra Payload,
   fuente de verdad desde el grupo D. */
export default async function VehiculoDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const res = await payload.find({
    collection: "vehiculos",
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
  });
  const vehiculo = res.docs[0];
  if (!vehiculo) notFound();

  const [uiLabels, siteGlobal, headings] = await Promise.all([
    payload.findGlobal({ slug: "uiLabels" }),
    payload.findGlobal({ slug: "site" }),
    payload.findGlobal({ slug: "sectionHeadings" }),
  ]);

  const marca =
    typeof vehiculo.marca === "object"
      ? vehiculo.marca
      : await payload.findByID({ collection: "marcas", id: vehiculo.marca });

  // SEC-12 — mismo criterio que `getRelacionados` (Fase 1): misma marca O
  // precio dentro de ±15%, excluyendo el vehículo vigente.
  const precioTolerancia = vehiculo.precio * 0.15;
  const relacionadosResult = await payload.find({
    collection: "vehiculos",
    where: {
      id: { not_equals: vehiculo.id },
      _status: { equals: "published" },
      or: [
        { marca: { equals: marca.id } },
        {
          and: [
            { precio: { greater_than_equal: vehiculo.precio - precioTolerancia } },
            { precio: { less_than_equal: vehiculo.precio + precioTolerancia } },
          ],
        },
      ],
    },
    sort: "order",
    limit: 3,
  });

  const whatsappUrl = buildWhatsappUrl({
    numero: siteGlobal.whatsappNumero,
    mensajeBase: siteGlobal.whatsappMensajeBase,
    modelo: vehiculo.modelo,
    id: vehiculo.codigo,
  });

  const vehiculoSeo: VehiculoContent | undefined = getVehiculoBySlug(slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      {/* JSON-LD Vehicle+Offer: dato propio (content/vehiculos + marcas), nunca
          input de usuario, pero igual pasa por DOMPurify (ARQUITECTURA.md §5
          regla 6) antes del sink de HTML crudo — defensa en profundidad además
          del escape de "<" que ya hace toJsonLdScript. */}
      {vehiculoSeo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(toJsonLdScript(jsonLdVehicle(vehiculoSeo, marca.nombre)), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) }}
        />
      )}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* SEC-10 — galería. */}
        <div className="lg:col-span-7">
          <Gallery galeria={vehiculo.galeria} />
        </div>

        {/* SEC-11 — ficha técnica + CTA WhatsApp (sticky en desktop). */}
        <div className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-3">
            <Badge variant={vehiculo.estado} className="w-fit">
              {uiLabels.estadoLabels[vehiculo.estado]}
            </Badge>
            <h1 className="text-h1 text-foreground">
              {vehiculo.modelo} {vehiculo.anio}
            </h1>
            <PriceTag precio={vehiculo.precio} size="h3" />
          </div>

          <SpecList vehiculo={vehiculo} marcaNombre={marca.nombre} labels={uiLabels} />

          <p className="text-base text-muted-foreground">{vehiculo.descripcion}</p>

          <WhatsAppButton
            vehiculo={vehiculo}
            ctaWhatsapp={uiLabels.detalleCtaWhatsapp}
            ctaVendido={uiLabels.detalleCtaVendido}
            whatsappUrl={whatsappUrl}
          />
        </div>
      </div>

      {/* SEC-12 — relacionados. */}
      <Related relacionados={relacionadosResult.docs} titulo={headings.relacionadosTitulo} />
    </div>
  );
}
