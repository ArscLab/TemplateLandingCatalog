import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { Hero } from "@/components/blocks/Hero";
import { TrustBar } from "@/components/blocks/TrustBar";
import { FeaturedCatalog } from "@/components/blocks/FeaturedCatalog";
import { HowItWorks } from "@/components/blocks/HowItWorks";
import { Differentiators } from "@/components/blocks/Differentiators";
import { Testimonials } from "@/components/blocks/Testimonials";
import { Faq } from "@/components/blocks/Faq";
import { ContactCta } from "@/components/blocks/ContactCta";
import { metaHomeTitulo, metaHomeDescripcion, site } from "@/content/site";
import { jsonLdDealer, toJsonLdScript } from "@/lib/seo";

export const metadata: Metadata = {
  title: metaHomeTitulo, // TXT-110
  description: metaHomeDescripcion, // TXT-111
  alternates: { canonical: "/" },
  openGraph: {
    title: metaHomeTitulo,
    description: metaHomeDescripcion,
    siteName: site.nombre,
    type: "website",
  },
};

/* Home (SEC-01…08) — versión estructural (prompt 09). Skin final,
   animaciones (ANM-xx) y formularios funcionales (FRM-01/02) llegan en los
   prompts 12-15. `#tasacion` es un ancla placeholder: SEC-08/09 y FRM-02
   viven en footer/nav (no hay sección dedicada de tasación en home).
   JSON-LD AutoDealer (LocalBusiness): dato propio (content/site), nunca
   input de usuario, pero igual pasa por DOMPurify (ARQUITECTURA.md §5 regla
   6) antes del sink de HTML crudo — defensa en profundidad además del escape
   de "<" que ya hace toJsonLdScript. */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(toJsonLdScript(jsonLdDealer()), { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) }}
      />
      <Hero />
      <TrustBar />
      <FeaturedCatalog />
      <HowItWorks />
      <Differentiators />
      <Testimonials />
      <Faq />
      <div id="tasacion" className="sr-only" aria-hidden="true" />
      <ContactCta />
    </>
  );
}
