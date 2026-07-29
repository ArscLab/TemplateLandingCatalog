import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getPayload } from "payload";
import config from "@payload-config";
import { Button } from "@/components/ui/Button";
import { LeadTracker } from "@/components/ui/LeadTracker";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `formCopy` revalida
   on-demand al publicar. */
export const revalidate = 300;

/* Confirmación de lead (FRM-01/02). El guion sólo define un mensaje —el mismo
   sirve para form_type "contacto" y "tasacion"—, así que `?tipo` se lee (Fase 2
   podría personalizar el mensaje por tipo) pero hoy no cambia el texto. */
export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site" });

  return {
    title: site.seo.metaGraciasTitulo, // TXT-116
    description: site.seo.metaGraciasDescripcion, // TXT-117
    alternates: { canonical: "/gracias" },
    robots: { index: false, follow: false },
  };
}

export default async function GraciasPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  // El guion define un único mensaje para ambos tipos; `tipo` (contacto |
  // tasacion) queda leído y expuesto como data-attr para tests/telemetría, y
  // la Fase 2 podría personalizar el copy sin cambiar la ruta. También arma el
  // payload del evento lead_submit (ver LeadTracker más abajo).
  const tipoLead = tipo === "tasacion" ? "tasacion" : "contacto";

  const payload = await getPayload({ config });
  const formCopy = await payload.findGlobal({ slug: "formCopy" });

  return (
    <div
      data-lead-tipo={tipoLead}
      className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center md:px-8"
    >
      <LeadTracker formType={tipoLead} />
      <CheckCircle2 className="h-12 w-12 text-success" aria-hidden="true" />
      <h1 className="text-h1 text-foreground">{formCopy.graciasTitulo}</h1>
      <p className="text-base text-muted-foreground">{formCopy.graciasTexto}</p>
      <Button asChild size="lg">
        <Link href="/vehiculos">{formCopy.graciasCta}</Link>
      </Button>
    </div>
  );
}
