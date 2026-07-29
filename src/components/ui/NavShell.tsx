import type { Nav, Site } from "@/payload-types";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { NavScroll } from "@/components/ui/NavScroll";

/* CMP-07 — NavShell. Contenedor RSC: recibe nav/site (consultados en el
   layout RSC) y resuelve el enlace de WhatsApp en el servidor; delega la
   interacción (scroll blur, link activo, menú mobile, toggle) a la hoja
   client NavScroll. */
export function NavShell({ nav, site }: { nav: Nav; site: Site }) {
  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
  });

  return <NavScroll nav={nav} whatsappUrl={whatsappUrl} />;
}
