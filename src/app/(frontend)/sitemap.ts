import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { siteUrl } from "@/lib/seo";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `vehiculos` revalida
   on-demand al publicar. */
export const revalidate = 300;

/* sitemap.xml por código (LDD §10): rutas estáticas + una entrada por slug de
   vehículo publicado. `/gracias` queda fuera (noindex — ver robots.ts y su
   metadata). `siteUrl` (NEXT_PUBLIC_SITE_URL, pública — no secreto) sigue
   siendo la fuente de la base de URL, igual que en el resto de las rutas SEO. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });

  const rutasEstaticas: MetadataRoute.Sitemap = ["", "/vehiculos", "/privacidad", "/terminos"].map(
    (ruta) => ({
      url: `${siteUrl}${ruta}`,
      lastModified: new Date(),
    }),
  );

  const vehiculosResult = await payload.find({
    collection: "vehiculos",
    where: { _status: { equals: "published" } },
    sort: "order",
    limit: 1000,
  });

  const rutasVehiculos: MetadataRoute.Sitemap = vehiculosResult.docs.map((v) => ({
    url: `${siteUrl}/vehiculos/${v.slug}`,
    lastModified: new Date(v.fechaPublicado),
  }));

  return [...rutasEstaticas, ...rutasVehiculos];
}
