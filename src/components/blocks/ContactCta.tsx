import { MessageCircle } from "lucide-react";
import {
  contactoCtaTitulo,
  contactoCtaSubtitulo,
  contactoCtaAlternativa,
} from "@/content/leads";
import { site } from "@/content/site";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/blocks/ContactForm";
import { TasacionForm } from "@/components/blocks/TasacionForm";

/* SEC-08 — CTA de contacto (FRM-01) + disparador de tasación (FRM-02). RSC:
   resuelve el enlace de WhatsApp en el servidor y delega la interacción a dos
   hojas client (ContactForm y TasacionForm). Dos columnas desde md: texto +
   WhatsApp + "Vende tu auto" a la izquierda; el formulario de contacto a la
   derecha. El botón "Vende tu auto" abre el modal de tasación (el ancla
   #tasacion sr-only —en page.tsx— precede a esta sección). */
export function ContactCta() {
  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
  });

  return (
    <section id="contacto" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <div className="grid grid-cols-1 gap-10 rounded-lg border border-border bg-card p-6 md:grid-cols-2 md:p-10">
        <div className="flex flex-col gap-4">
          <h2 className="text-h2 text-foreground">{contactoCtaTitulo}</h2>
          <p className="text-base text-muted-foreground">{contactoCtaSubtitulo}</p>
          <Button asChild variant="secondary" className="w-fit">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {contactoCtaAlternativa}
            </a>
          </Button>

          <div className="mt-2 border-t border-border pt-4">
            <TasacionForm />
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
