import { Hero } from "@/components/blocks/Hero";
import { TrustBar } from "@/components/blocks/TrustBar";
import { FeaturedCatalog } from "@/components/blocks/FeaturedCatalog";
import { HowItWorks } from "@/components/blocks/HowItWorks";
import { Differentiators } from "@/components/blocks/Differentiators";
import { Testimonials } from "@/components/blocks/Testimonials";
import { Faq } from "@/components/blocks/Faq";
import { ContactCta } from "@/components/blocks/ContactCta";

/* Home (SEC-01…08) — versión estructural (prompt 09). Skin final,
   animaciones (ANM-xx) y formularios funcionales (FRM-01/02) llegan en los
   prompts 12-15. `#tasacion` es un ancla placeholder: SEC-08/09 y FRM-02
   viven en footer/nav (no hay sección dedicada de tasación en home). */
export default function HomePage() {
  return (
    <>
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
