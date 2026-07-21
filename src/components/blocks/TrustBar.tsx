import { stats } from "@/content/stats";

/* SEC-02 — Barra de confianza. Grid 2×2 en mobile, fila de 4 con separadores
   `divide-x` desde `sm`. El contador animado (ANM-10) llega en el prompt 13:
   por ahora el valor final se muestra directo. */
export function TrustBar() {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-4 py-10 sm:grid-cols-4 sm:divide-x sm:divide-border md:px-8">
        {stats.items.map((item) => (
          <div key={item.etiqueta} className="flex flex-col items-center gap-1 px-2 text-center sm:px-4">
            <span className="text-h2 tabular-nums text-foreground">
              {item.valor}
              {item.sufijo}
            </span>
            <span className="text-sm text-muted-foreground">{item.etiqueta}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
