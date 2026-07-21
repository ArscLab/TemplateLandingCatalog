import { faq, faqTitulo } from "@/content/faq";

/* SEC-07 — FAQ. Lista estructural con <details>/<summary> nativos (foco,
   teclado y aria-expanded los da el navegador); el Accordion final (CMP-05,
   Radix) llega en el prompt 14. El primer item abre por defecto. */
export function Faq() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <h2 className="text-center text-h2 text-foreground">{faqTitulo}</h2>

      <div className="mt-8 flex flex-col gap-3">
        {faq.map((item, i) => (
          <details
            key={item.id}
            open={i === 0}
            className="rounded-lg border border-border bg-card p-4"
          >
            <summary className="cursor-pointer list-none text-base font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              {item.pregunta}
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{item.respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
