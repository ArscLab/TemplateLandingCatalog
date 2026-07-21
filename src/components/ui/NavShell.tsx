import { nav } from "@/content/nav";
import { site } from "@/content/site";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { NavScroll } from "@/components/ui/NavScroll";

/* CMP-07 — NavShell. Contenedor RSC: resuelve datos de contenido (nav, site) y
   el enlace de WhatsApp en el servidor, y delega la interacción (scroll blur,
   link activo, menú mobile, toggle) a la hoja client NavScroll. */
export function NavShell() {
  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
  });

  return <NavScroll nav={nav} whatsappUrl={whatsappUrl} />;
}
