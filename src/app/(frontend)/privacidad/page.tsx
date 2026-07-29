import type { Metadata } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { formatFecha } from "@/lib/format";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `legal` revalida on-demand. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site" });

  return {
    title: site.seo.metaPrivacidadTitulo, // TXT-118
    alternates: { canonical: "/privacidad" },
  };
}

export default async function PrivacidadPage() {
  const payload = await getPayload({ config });
  const legal = await payload.findGlobal({ slug: "legal" });
  const { titulo, actualizado, cuerpo } = legal.privacidad;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-16 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-foreground">{titulo}</h1>
        <p className="text-sm text-muted-foreground">
          {legal.actualizadoLabel}: {formatFecha(actualizado)}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {cuerpo.map((item, i) => (
          <p key={item.id ?? i} className="text-base text-muted-foreground">
            {item.parrafo}
          </p>
        ))}
      </div>
    </div>
  );
}
