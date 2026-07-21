import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/* robots.txt por código (LDD §10): permite todo salvo /gracias (noindex — la
   propia metadata de esa ruta también marca robots:{index:false}). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/gracias"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
