import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { getPayload } from "payload";
import config from "@payload-config";
import { Hero } from "@/components/blocks/Hero";
import { TrustBar } from "@/components/blocks/TrustBar";
import { FeaturedCatalog } from "@/components/blocks/FeaturedCatalog";
import { HowItWorks } from "@/components/blocks/HowItWorks";
import { Differentiators } from "@/components/blocks/Differentiators";
import { Testimonials } from "@/components/blocks/Testimonials";
import { Faq } from "@/components/blocks/Faq";
import { ContactCta } from "@/components/blocks/ContactCta";
import { jsonLdDealer, toJsonLdScript } from "@/lib/seo";

/* Piso ISR (CDD §4 Revalidación): 300s; los hooks de Payload revalidan
   on-demand al publicar (vehiculos/marcas/hero/trustBar/…). */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site" });

  return {
    title: site.seo.metaHomeTitulo, // TXT-110
    description: site.seo.metaHomeDescripcion, // TXT-111
    alternates: { canonical: "/" },
    openGraph: {
      title: site.seo.metaHomeTitulo,
      description: site.seo.metaHomeDescripcion,
      siteName: site.nombre,
      type: "website",
    },
  };
}

/* Home (SEC-01…08) — versión estructural (prompt 09). Skin final,
   animaciones (ANM-xx) y formularios funcionales (FRM-01/02) llegan en los
   prompts 12-15. `#tasacion` es un ancla placeholder: SEC-08/09 y FRM-02
   viven en footer/nav (no hay sección dedicada de tasación en home).
   JSON-LD AutoDealer (LocalBusiness): dato propio (content/site), nunca
   input de usuario, pero igual pasa por DOMPurify (ARQUITECTURA.md §5 regla
   6) antes del sink de HTML crudo — defensa en profundidad además del escape
   de "<" que ya hace toJsonLdScript.
   Grupo A (paso 07): Hero/TrustBar/QuickSearch migran a Payload acá. La
   consulta de `announcement` vive en esta page (no en layout.tsx): layout
   envuelve `children` ya renderizado y no puede inyectarle props, así que el
   único RSC con acceso a Hero es este — layout.tsx solo resuelve nav/site
   (consumidos por NavShell/FooterShell, que sí renderiza directamente). */
export default async function HomePage() {
  const payload = await getPayload({ config });
  const [
    hero,
    announcement,
    trustBar,
    anioRangosResult,
    precioRangosResult,
    marcasResult,
    destacadosResult,
    stepsResult,
    featuresResult,
    testimonialsResult,
    faqResult,
    headings,
    formCopy,
    siteGlobal,
  ] = await Promise.all([
    payload.findGlobal({ slug: "hero" }),
    payload.findGlobal({ slug: "announcement" }),
    payload.findGlobal({ slug: "trustBar" }),
    payload.find({ collection: "searchRangosAnio", sort: "order", limit: 100 }),
    payload.find({ collection: "searchRangosPrecio", sort: "order", limit: 100 }),
    payload.find({ collection: "marcas", sort: "order", limit: 100 }),
    payload.find({
      collection: "vehiculos",
      where: { destacado: { equals: true }, _status: { equals: "published" } },
      sort: "order",
      limit: 100,
    }),
    payload.find({ collection: "steps", sort: "order", limit: 100 }),
    payload.find({
      collection: "features",
      where: { _status: { equals: "published" } },
      sort: "order",
      limit: 100,
    }),
    payload.find({
      collection: "testimonials",
      where: { _status: { equals: "published" } },
      sort: "order",
      limit: 100,
    }),
    payload.find({
      collection: "faq",
      where: { _status: { equals: "published" } },
      sort: "order",
      limit: 100,
    }),
    payload.findGlobal({ slug: "sectionHeadings" }),
    payload.findGlobal({ slug: "formCopy" }),
    payload.findGlobal({ slug: "site" }),
  ]);

  const vehiculoDestacado =
    typeof hero.vehiculoDestacado === "object"
      ? hero.vehiculoDestacado
      : await payload.findByID({ collection: "vehiculos", id: hero.vehiculoDestacado });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(toJsonLdScript(jsonLdDealer()), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) }}
      />
      <Hero
        hero={hero}
        announcement={announcement}
        vehiculoDestacado={vehiculoDestacado}
        anioRangos={anioRangosResult.docs}
        precioRangos={precioRangosResult.docs}
        marcas={marcasResult.docs}
      />
      <TrustBar items={trustBar.items} />
      <FeaturedCatalog
        destacados={destacadosResult.docs}
        marcas={marcasResult.docs}
        titulo={headings.catalogoDestacadoTitulo}
        link={headings.catalogoDestacadoLink}
        vacio={headings.catalogoDestacadoVacio}
      />
      <HowItWorks steps={stepsResult.docs} titulo={headings.stepsTitulo} />
      <Differentiators features={featuresResult.docs} titulo={headings.featuresTitulo} />
      <Testimonials testimonials={testimonialsResult.docs} titulo={headings.testimonialsTitulo} />
      <Faq faq={faqResult.docs} titulo={headings.faqTitulo} />
      <div id="tasacion" className="sr-only" aria-hidden="true" />
      <ContactCta headings={headings} formCopy={formCopy} site={siteGlobal} />
    </>
  );
}
