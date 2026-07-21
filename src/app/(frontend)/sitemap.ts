import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getAllSlugs, getAllVehiculos } from "@/lib/vehiculos";

/* sitemap.xml por código (LDD §10): rutas estáticas + una entrada por slug de
   vehículo. `/gracias` queda fuera (noindex — ver robots.ts y su metadata). */
export default function sitemap(): MetadataRoute.Sitemap {
  const rutasEstaticas: MetadataRoute.Sitemap = ["", "/vehiculos", "/privacidad", "/terminos"].map(
    (ruta) => ({
      url: `${siteUrl}${ruta}`,
      lastModified: new Date(),
    }),
  );

  const fechaPorSlug = new Map(getAllVehiculos().map((v) => [v.slug, v.fechaPublicado]));

  const rutasVehiculos: MetadataRoute.Sitemap = getAllSlugs().map((slug) => ({
    url: `${siteUrl}/vehiculos/${slug}`,
    lastModified: new Date(fechaPorSlug.get(slug) ?? Date.now()),
  }));

  return [...rutasEstaticas, ...rutasVehiculos];
}
