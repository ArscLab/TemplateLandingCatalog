import { notFound } from "next/navigation";
import type { ReactNode } from "react";

/* Las páginas bajo `_dev/` (kitchen-sinks de UI y assets, pasos 05/06) son SÓLO
   para inspección manual en desarrollo — NO forman parte del sitio público. En
   el build de producción (`NODE_ENV === "production"`) este layout las convierte
   en 404, de modo que `/_dev/*` NO es accesible en prod. En `next dev` se
   renderizan normalmente. */
export default function DevLayout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <>{children}</>;
}
