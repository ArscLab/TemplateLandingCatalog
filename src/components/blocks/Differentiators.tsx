import type { Feature } from "@/payload-types";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/blocks/Reveal";
import { Stagger } from "@/components/ui/Stagger";

type DifferentiatorsProps = {
  features: Feature[];
  titulo: string;
};

/* SEC-05 — Diferenciales. Grid 1/2×2/4 columnas; icono en contenedor
   `bg-muted` redondeado por feature; Stagger revela las 4 tarjetas al entrar
   en viewport. */
export function Differentiators({ features, titulo }: DifferentiatorsProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <Reveal>
        <h2 className="text-center text-h2 text-foreground">{titulo}</h2>
      </Reveal>

      <Stagger className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div key={feature.id} className="flex flex-col gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
              <Icon name={feature.icono} className="h-6 w-6 text-foreground" />
            </div>
            <h3 className="text-h3 text-foreground">{feature.titulo}</h3>
            <p className="text-sm text-muted-foreground">{feature.texto}</p>
          </div>
        ))}
      </Stagger>
    </section>
  );
}
