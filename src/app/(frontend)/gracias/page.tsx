import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { graciasTitulo, graciasTexto, graciasCta } from "@/content/leads";
import { Button } from "@/components/ui/Button";

/* Confirmación de lead (FRM-01/02). El guion sólo define un mensaje —el mismo
   sirve para form_type "contacto" y "tasacion"—, así que `?tipo` se lee (Fase 2
   podría personalizar el mensaje por tipo) pero hoy no cambia el texto. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function GraciasPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  // El guion define un único mensaje para ambos tipos; `tipo` (contacto |
  // tasacion) queda leído y expuesto como data-attr para tests/telemetría, y
  // la Fase 2 podría personalizar el copy sin cambiar la ruta.
  const tipoLead = tipo === "tasacion" ? "tasacion" : "contacto";

  return (
    <div
      data-lead-tipo={tipoLead}
      className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center md:px-8"
    >
      <CheckCircle2 className="h-12 w-12 text-success" aria-hidden="true" />
      <h1 className="text-h1 text-foreground">{graciasTitulo}</h1>
      <p className="text-base text-muted-foreground">{graciasTexto}</p>
      <Button asChild size="lg">
        <Link href="/vehiculos">{graciasCta}</Link>
      </Button>
    </div>
  );
}
