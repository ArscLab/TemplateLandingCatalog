import type { Faq as FaqItem } from "@/payload-types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Reveal } from "@/components/blocks/Reveal";

type FaqProps = {
  faq: FaqItem[];
  titulo: string;
};

/* SEC-07 — FAQ. Accordion accesible (CMP-05, Radix): single collapsible,
   primer item abierto por defecto, navegación por teclado y aria-expanded
   nativos de Radix. max-w-3xl centrado. `item.id` es numérico en Payload
   (antes string tipo "q-01"): se castea a string para Accordion (Radix exige
   `value: string`). */
export function Faq({ faq, titulo }: FaqProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <Reveal>
        <h2 className="text-center text-h2 text-foreground">{titulo}</h2>
      </Reveal>

      <Reveal delay={0.1}>
        <Accordion
          type="single"
          collapsible
          defaultValue={String(faq[0]!.id)}
          className="mt-8 flex flex-col gap-3"
        >
          {faq.map((item) => (
            <AccordionItem key={item.id} value={String(item.id)}>
              <AccordionTrigger>{item.pregunta}</AccordionTrigger>
              <AccordionContent>{item.respuesta}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
