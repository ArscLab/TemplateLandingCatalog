/* SEC-09 — Contador de resultados (TXT-091). Server component: recibe el
   texto ya interpolado (token {n} resuelto en la page vía uiLabels.catalogoContador).
   El contenedor lleva `role="status"` + `aria-live="polite"` y PERSISTE entre
   las navegaciones soft del FilterSidebar (router.replace, scroll:false): al
   re-renderizar el server sólo cambia el texto de este mismo nodo —no se
   re-monta desde cero—, así los lectores de pantalla anuncian el nuevo total
   cada vez que se aplica o limpia un filtro. */
export function ResultsCount({ texto }: { texto: string }) {
  return (
    <p role="status" aria-live="polite" className="text-base text-muted-foreground">
      {texto}
    </p>
  );
}
