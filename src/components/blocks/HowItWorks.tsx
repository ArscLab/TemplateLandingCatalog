import type { Step } from "@/payload-types";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/blocks/Reveal";
import { Stagger } from "@/components/ui/Stagger";

type HowItWorksProps = {
  steps: Step[];
  titulo: string;
};

/* SEC-04 — Cómo funciona. 3 pasos numerados con icono lucide dinámico
   (resuelto vía whitelist en Icon.tsx). Apilado en mobile, 3 columnas en
   tablet/desktop; línea conectora sutil detrás de los círculos numerados
   (visible en el hueco entre cards — las cards, sin z-index explícito, ya
   pintan por encima de la línea absoluta por ser el siguiente stacking
   context; `relative z-10` en el grid lo deja explícito). */
export function HowItWorks({ steps, titulo }: HowItWorksProps) {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <Reveal>
        <h2 className="text-center text-h2 text-foreground">{titulo}</h2>
      </Reveal>

      <div className="relative mt-12">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-11 z-0 hidden h-px bg-border md:block"
        />

        <Stagger
          className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          itemClassName="h-full"
        >
          {steps.map((step) => (
            <Card key={step.numero} className="flex h-full flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {step.numero}
                </span>
                <Icon name={step.icono} className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-h3 text-foreground">{step.titulo}</h3>
              <p className="text-sm text-muted-foreground">{step.texto}</p>
            </Card>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
