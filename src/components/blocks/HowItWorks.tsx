import { steps } from "@/content/steps";
import { Icon } from "@/components/ui/Icon";
import { Card } from "@/components/ui/Card";

/* SEC-04 — Cómo funciona. 3 pasos numerados con icono lucide dinámico
   (resuelto vía whitelist en Icon.tsx). Apilado en mobile, 3 columnas en
   tablet/desktop. */
export function HowItWorks() {
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <h2 className="text-center text-h2 text-foreground">{steps.titulo}</h2>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {steps.items.map((step) => (
          <Card key={step.numero} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                {step.numero}
              </span>
              <Icon name={step.icono} className="h-6 w-6 text-accent" />
            </div>
            <h3 className="text-h3 text-foreground">{step.titulo}</h3>
            <p className="text-sm text-muted-foreground">{step.texto}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
