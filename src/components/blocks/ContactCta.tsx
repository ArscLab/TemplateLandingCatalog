import { MessageCircle } from "lucide-react";
import type { FormCopy, SectionHeading, Site } from "@/payload-types";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/blocks/ContactForm";
import { TasacionForm } from "@/components/blocks/TasacionForm";

type ContactCtaProps = {
  headings: Pick<
    SectionHeading,
    | "contactoCtaTitulo"
    | "contactoCtaSubtitulo"
    | "contactoCtaAlternativa"
    | "tasacionTitulo"
    | "tasacionSubtitulo"
  >;
  formCopy: FormCopy;
  site: Pick<Site, "whatsappNumero" | "whatsappMensajeBase">;
};

/* SEC-08 — CTA de contacto (FRM-01) + disparador de tasación (FRM-02). RSC:
   resuelve el enlace de WhatsApp en el servidor y delega la interacción a dos
   hojas client (ContactForm y TasacionForm). Dos columnas desde md: texto +
   WhatsApp + "Vende tu auto" a la izquierda; el formulario de contacto a la
   derecha. El botón "Vende tu auto" abre el modal de tasación (el ancla
   #tasacion sr-only —en page.tsx— precede a esta sección). `formCopy` llega
   completo desde home page.tsx y cada hoja hija recorta el subconjunto que
   necesita vía su propio tipo `Pick`. */
export function ContactCta({ headings, formCopy, site }: ContactCtaProps) {
  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
  });

  return (
    <section id="contacto" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <div className="grid grid-cols-1 gap-10 rounded-lg border border-border bg-card p-6 md:grid-cols-2 md:p-10">
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-foreground">{headings.contactoCtaTitulo}</h2>
          <p className="text-base text-muted-foreground">{headings.contactoCtaSubtitulo}</p>
          <Button asChild variant="secondary" className="w-fit">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {headings.contactoCtaAlternativa}
            </a>
          </Button>

          <div className="mt-2 border-t border-border pt-4">
            <TasacionForm
              tasacionTitulo={headings.tasacionTitulo}
              tasacionSubtitulo={headings.tasacionSubtitulo}
              formCopy={formCopy}
            />
          </div>
        </div>

        <ContactForm formCopy={formCopy} />
      </div>
    </section>
  );
}
