import Link from "next/link";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { Logo } from "@/lib/assets/Logo";
import { Button } from "@/components/ui/Button";
import type { Nav, Site } from "@/payload-types";
import { buildWhatsappUrl } from "@/lib/whatsapp";

/* CMP-09 / SEC-13 — FooterShell. <footer> RSC de 4 columnas (apiladas en mobile).
   Recibe nav/site (consultados en el layout RSC). El año del copyright se
   calcula en el servidor (`new Date().getFullYear()`) para que no haya
   mismatch de hidratación con el cliente. */
export function FooterShell({ nav, site }: { nav: Nav; site: Site }) {
  const year = new Date().getFullYear();
  const whatsappUrl = buildWhatsappUrl({
    numero: site.whatsappNumero,
    mensajeBase: site.whatsappMensajeBase,
  });

  const linkCls =
    "rounded-sm text-sm text-muted-foreground transition-colors duration-base hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
        {/* col1 — marca + claim (TXT-101) */}
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">{site.claim}</p>
        </div>

        {/* col2 — navegación */}
        <nav aria-label="Navegación del pie" className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Navegación</h2>
          <ul className="flex flex-col gap-2">
            {nav.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* col3 — legal */}
        <nav aria-label="Enlaces legales" className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Legal</h2>
          <ul className="flex flex-col gap-2">
            {nav.legales.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* col4 — contacto */}
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Contacto</h2>
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {/* TXT-102 */}
              <span>{site.direccion}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {/* TXT-103 */}
              <span>{site.horarios}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href={`mailto:${site.email}`} className={linkCls}>
                {site.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href={`tel:${site.telefono.replace(/\s+/g, "")}`} className={linkCls}>
                {site.telefono}
              </a>
            </li>
          </ul>
          <Button asChild size="sm" className="mt-1 w-fit">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              {nav.ctaWhatsapp}
            </a>
          </Button>
        </div>
      </div>

      {/* barra inferior — copyright (TXT-104) + legales */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>© {year} {site.nombre}. Todos los derechos reservados.</p>
          <ul className="flex flex-wrap gap-4">
            {nav.legales.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
