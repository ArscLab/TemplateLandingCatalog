"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { errorBoundaryTexto, volverAlInicio } from "@/content/errors";
import { Button } from "@/components/ui/Button";

/* Error boundary de (frontend). Next exige que sea Client Component. */
export default function Error({ error }: { error: Error & { digest?: string } }) {
  if (process.env.NODE_ENV !== "production") console.error(error);

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center md:px-8">
      <TriangleAlert className="h-12 w-12 text-destructive" aria-hidden="true" />
      <p className="text-h2 text-foreground">{errorBoundaryTexto}</p>
      <Button asChild size="lg">
        <Link href="/">{volverAlInicio}</Link>
      </Button>
    </div>
  );
}
