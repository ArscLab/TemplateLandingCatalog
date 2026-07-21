import { Star } from "lucide-react";
import { testimonials, testimonialsTitulo } from "@/content/testimonials";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

/* SEC-06 — Testimonios. Avatar determinístico por avatarSeed (CMP-10/AST-08),
   estrellas decorativas + calificación anunciada por texto (sr-only). */
export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <h2 className="text-center text-h2 text-foreground">{testimonialsTitulo}</h2>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {testimonials.map((testimonial) => (
          <Card key={testimonial.id} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar seed={testimonial.avatarSeed} nombre={testimonial.nombre} />
              <div>
                <p className="text-sm font-semibold text-foreground">{testimonial.nombre}</p>
                <p className="text-xs text-muted-foreground">{testimonial.ubicacion}</p>
              </div>
            </div>

            <div className="flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < testimonial.rating ? "fill-primary text-primary" : "text-muted",
                  )}
                />
              ))}
            </div>
            <p className="sr-only">Calificación: {testimonial.rating} de 5 estrellas</p>

            <p className="text-sm text-muted-foreground">&ldquo;{testimonial.texto}&rdquo;</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
