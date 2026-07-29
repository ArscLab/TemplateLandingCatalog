import type { TrustBar as TrustBarGlobal } from "@/payload-types";
import { Counter } from "@/components/ui/Counter";

type TrustBarProps = {
  items: TrustBarGlobal["items"];
};

/* SEC-02 — Barra de confianza. Grid 2×2 en mobile, fila de 4 con separadores
   `divide-x` desde `sm`. Cada métrica anima 0→valor (ANM-10, CMP Counter) la
   primera vez que entra en viewport; los valores no enteros (4.9) muestran un
   decimal. El sufijo y la etiqueta acompañan al número. */
export function TrustBar({ items }: TrustBarProps) {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-4 py-10 sm:grid-cols-4 sm:divide-x sm:divide-border md:px-8">
        {items.map((item) => (
          <div key={item.etiqueta} className="flex flex-col items-center gap-1 px-2 text-center sm:px-4">
            <Counter
              value={item.valor}
              suffix={item.sufijo ?? ""}
              decimals={Number.isInteger(item.valor) ? 0 : 1}
              className="text-h2 tabular-nums text-foreground"
            />
            <span className="text-sm text-muted-foreground">{item.etiqueta}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
