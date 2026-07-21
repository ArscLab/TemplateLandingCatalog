import { MessageCircle } from "lucide-react";
import {
  contactoCtaTitulo,
  contactoCtaSubtitulo,
  contactoCtaAlternativa,
  frmLabelNombre,
  frmLabelTelefono,
  frmLabelEmail,
  frmLabelMensaje,
  frmLabelPrivacidad,
  frmBotonContacto,
} from "@/content/leads";
import { site } from "@/content/site";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/* SEC-08 — CTA de contacto (FRM-01). El formulario es un placeholder visual:
   el botón es type="button" (sin submit) porque la Server Action, validación
   y estados idle/enviando/éxito/error llegan en el prompt 15. Dos columnas
   desde md: texto+WhatsApp a la izquierda, formulario a la derecha. */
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
        </div>

        <form className="flex flex-col gap-4">
          <Field label={frmLabelNombre} name="nombre" required />
          <Field label={frmLabelTelefono} name="telefono" type="tel" required />
          <Field label={frmLabelEmail} name="email" type="email" />
          <Field label={frmLabelMensaje} name="mensaje" type="textarea" required />
          <Field label={frmLabelPrivacidad} name="privacidad" type="checkbox" required />
          <Button type="button" className="mt-2">
            {frmBotonContacto}
          </Button>
        </form>
      </div>
    </section>
  );
}
