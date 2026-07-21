import { catalogoContador } from "@/content/vehiculos";

/* SEC-09 — Contador de resultados (TXT-091). Server component: recibe `n` ya
   calculado por la page. El contenedor lleva `role="status"` + `aria-live="polite"`
   y PERSISTE entre las navegaciones soft del FilterSidebar (router.replace,
   scroll:false): al re-renderizar el server sólo cambia el texto de este mismo
   nodo —no se re-monta desde cero—, así los lectores de pantalla anuncian el
   nuevo total cada vez que se aplica o limpia un filtro. */
export function ResultsCount({ n }: { n: number }) {
  return (
    <p role="status" aria-live="polite" className="text-base text-muted-foreground">
      {catalogoContador(n)}
    </p>
  );
}
