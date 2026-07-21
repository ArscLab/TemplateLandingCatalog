import type { Metadata } from "next";
import { legal, legalActualizadoLabel } from "@/content/legal";
import { metaTerminosTitulo } from "@/content/site";
import { formatFecha } from "@/lib/format";

export const metadata: Metadata = {
  title: metaTerminosTitulo, // TXT-119
  alternates: { canonical: "/terminos" },
};

export default function TerminosPage() {
  const { titulo, actualizado, cuerpo } = legal.terminos;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-16 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-foreground">{titulo}</h1>
        <p className="text-sm text-muted-foreground">
          {legalActualizadoLabel}: {formatFecha(actualizado)}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {cuerpo.map((parrafo, i) => (
          <p key={i} className="text-base text-muted-foreground">
            {parrafo}
          </p>
        ))}
      </div>
    </div>
  );
}
