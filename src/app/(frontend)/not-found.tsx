import Link from "next/link";
import { SearchX } from "lucide-react";
import { getPayload } from "payload";
import config from "@payload-config";
import { Button } from "@/components/ui/Button";

/* Piso ISR (CDD §4 Revalidación): 300s; hook de `errorPages` revalida
   on-demand ('/', 'layout') al publicar. */
export const revalidate = 300;

export default async function NotFound() {
  const payload = await getPayload({ config });
  const errorPages = await payload.findGlobal({ slug: "errorPages" });

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center md:px-8">
      <SearchX className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
      <h1 className="text-h1 text-foreground">{errorPages.notFoundTitulo}</h1>
      <p className="text-base text-muted-foreground">{errorPages.notFoundTexto}</p>
      <Button asChild size="lg">
        <Link href="/">{errorPages.volverAlInicio}</Link>
      </Button>
    </div>
  );
}
