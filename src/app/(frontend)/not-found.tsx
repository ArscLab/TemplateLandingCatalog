import Link from "next/link";
import { SearchX } from "lucide-react";
import { notFoundTitulo, notFoundTexto, volverAlInicio } from "@/content/errors";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center md:px-8">
      <SearchX className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
      <h1 className="text-h1 text-foreground">{notFoundTitulo}</h1>
      <p className="text-base text-muted-foreground">{notFoundTexto}</p>
      <Button asChild size="lg">
        <Link href="/">{volverAlInicio}</Link>
      </Button>
    </div>
  );
}
