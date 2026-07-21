import { MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import {
  specLabelMarca,
  specLabelAnio,
  specLabelKilometraje,
  specLabelTransmision,
  detalleCtaWhatsapp,
  detalleCtaVendido,
  relacionadosTitulo,
  estadoLabels,
  transmisionLabels,
} from "@/content/vehiculos";
import { marcas } from "@/content/marcas";
import { site } from "@/content/site";
import { getVehiculoBySlug, getRelacionados, getAllSlugs } from "@/lib/vehiculos";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { formatKm } from "@/lib/format";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PriceTag } from "@/components/ui/PriceTag";
import { VehicleCard } from "@/components/ui/VehicleCard";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

/* SEC-10/11/12 — detalle del vehículo, versión estructural. La galería
   interactiva (thumbs clicables, teclado, swipe) es CMP-16 y llega en el
   prompt 17; acá la imagen principal + thumbs son estáticos (misma silueta,
   sin JS). El WhatsApp flotante (CMP-17 variante flotante) también es 17. */
export default async function VehiculoDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehiculo = getVehiculoBySlug(slug);
  if (!vehiculo) notFound();

  const marca = marcas.find((m) => m.id === vehiculo.marca)?.nombre ?? vehiculo.marca;
  const relacionados = getRelacionados(vehiculo, 3);
  const vendido = vehiculo.estado === "vendido";

  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
    modelo: vehiculo.modelo,
    id: vehiculo.id,
  });

  const [principal, ...thumbs] = vehiculo.galeria;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* SEC-10 — galería estructural. */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          {principal && (
            <VehicleRender
              carroceria={principal.carroceria}
              color={principal.color}
              seed={principal.seed}
              alt={principal.alt}
            />
          )}
          {thumbs.length > 0 && (
            <div className="grid grid-cols-3 gap-3" role="group" aria-label="Fotos adicionales">
              {thumbs.map((foto) => (
                <VehicleRender
                  key={foto.seed}
                  carroceria={foto.carroceria}
                  color={foto.color}
                  seed={foto.seed}
                  alt={foto.alt}
                />
              ))}
            </div>
          )}
        </div>

        {/* SEC-11 — ficha técnica + CTA WhatsApp. */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <Badge variant={vehiculo.estado} className="w-fit">
              {estadoLabels[vehiculo.estado]}
            </Badge>
            <h1 className="text-h1 text-foreground">
              {vehiculo.modelo} {vehiculo.anio}
            </h1>
            <PriceTag precio={vehiculo.precio} size="h3" />
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 text-sm">
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{specLabelMarca}</dt>
              <dd className="font-medium tabular-nums text-foreground">{marca}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{specLabelAnio}</dt>
              <dd className="font-medium tabular-nums text-foreground">{vehiculo.anio}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{specLabelKilometraje}</dt>
              <dd className="font-medium tabular-nums text-foreground">{formatKm(vehiculo.kilometraje)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{specLabelTransmision}</dt>
              <dd className="font-medium tabular-nums text-foreground">
                {transmisionLabels[vehiculo.transmision]}
              </dd>
            </div>
          </dl>

          <p className="text-base text-muted-foreground">{vehiculo.descripcion}</p>

          <Button asChild size="lg" className="w-full sm:w-fit">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${vendido ? detalleCtaVendido : detalleCtaWhatsapp} — ${vehiculo.modelo} ${vehiculo.anio}`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {vendido ? detalleCtaVendido : detalleCtaWhatsapp}
            </a>
          </Button>
        </div>
      </div>

      {/* SEC-12 — relacionados. */}
      {relacionados.length > 0 && (
        <div className="mt-16 flex flex-col gap-6">
          <h2 className="text-h2 text-foreground">{relacionadosTitulo}</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relacionados.map((v) => (
              <VehicleCard key={v.id} vehiculo={v} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
