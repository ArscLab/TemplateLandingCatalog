import DOMPurify from "isomorphic-dompurify";
import { site } from "@/content/site";
import { transmisionLabels, type Vehiculo } from "@/content/vehiculos";

/* LIB — helpers de SEO estructurado (paso 018). Sin fetch externo: arma JSON-LD
   a partir de datos propios (content/). `siteUrl` alimenta canonical/OG/sitemap. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

/* Serializa un objeto propio (nunca input de usuario) para el sink de HTML
   crudo de <script type="application/ld+json"> (ARQUITECTURA.md §6: todo
   dangerouslySetInnerHTML sanitizado con DOMPurify o equivalente, en este
   mismo módulo). Dos capas: (1) escapa "<" para que un valor con "</script>"
   no pueda cerrar el tag anfitrión; (2) DOMPurify.sanitize con ALLOWED_TAGS
   vacío como defensa en profundidad — sobre JSON ya escapado (sin "<") es un
   no-op, pero si algún día el JSON-LD dejara de escapar antes de llegar acá,
   cualquier marcado HTML embebido se descarta igual. */
export function toJsonLdScript(data: unknown): string {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return DOMPurify.sanitize(json, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

const disponibilidadSchema: Record<Vehiculo["estado"], string> = {
  disponible: "https://schema.org/InStock",
  reservado: "https://schema.org/LimitedAvailability",
  vendido: "https://schema.org/SoldOut",
};

export function jsonLdVehicle(vehiculo: Vehiculo, marcaNombre: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: `${marcaNombre} ${vehiculo.modelo} ${vehiculo.anio}`,
    brand: marcaNombre,
    modelDate: String(vehiculo.anio),
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: vehiculo.kilometraje,
      unitCode: "KMT",
    },
    vehicleTransmission: transmisionLabels[vehiculo.transmision],
    offers: {
      "@type": "Offer",
      price: vehiculo.precio,
      priceCurrency: "MXN",
      availability: disponibilidadSchema[vehiculo.estado],
    },
  };
}

export function jsonLdDealer() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: site.nombre,
    address: site.direccion,
    telephone: site.telefono,
    openingHoursSpecification: site.horarios,
    url: siteUrl,
  };
}
