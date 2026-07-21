import { faq, faqTitulo } from "@/content/faq";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Reveal } from "@/components/blocks/Reveal";

/* SEC-07 — FAQ. Accordion accesible (CMP-05, Radix): single collapsible,
   primer item abierto por defecto, navegación por teclado y aria-expanded
   nativos de Radix. max-w-3xl centrado. */
export function Faq() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <Reveal>
        <h2 className="text-center text-h2 text-foreground">{faqTitulo}</h2>
      </Reveal>

      <Reveal delay={0.1}>
        <Accordion
          type="single"
          collapsible
          defaultValue={faq[0]!.id}
          className="mt-8 flex flex-col gap-3"
        >
          {faq.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.pregunta}</AccordionTrigger>
              <AccordionContent>{item.respuesta}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
