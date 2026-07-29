import { Star } from "lucide-react";
import type { Testimonial } from "@/payload-types";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/blocks/Reveal";
import { Stagger } from "@/components/ui/Stagger";
import { cn } from "@/lib/utils";

type TestimonialsProps = {
  testimonials: Testimonial[];
  titulo: string;
};

/* SEC-06 — Testimonios. Avatar determinístico por avatarSeed (CMP-10/AST-08),
   estrellas decorativas agrupadas en un `role="img"` con la calificación
   como `aria-label` (rol imagen: aria-label sí es válido ahí, a diferencia
   de un <span> genérico — ver nota CLAUDE.md paso 013). 3 col desktop /
   apilado mobile, revelado escalonado. */
export function Testimonials({ testimonials, titulo }: TestimonialsProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <Reveal>
        <h2 className="text-center text-h2 text-foreground">{titulo}</h2>
      </Reveal>

      <Stagger className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3" itemClassName="h-full">
        {testimonials.map((testimonial) => (
          <Card key={testimonial.id} className="flex h-full flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar seed={testimonial.avatarSeed} nombre={testimonial.nombre} />
              <div>
                <p className="text-sm font-semibold text-foreground">{testimonial.nombre}</p>
                <p className="text-xs text-muted-foreground">{testimonial.ubicacion}</p>
              </div>
            </div>

            <div
              className="flex gap-0.5"
              role="img"
              aria-label={`Calificación ${testimonial.rating} de 5`}
            >
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4",
                    i < testimonial.rating ? "fill-primary text-primary" : "text-muted",
                  )}
                />
              ))}
            </div>

            <p className="text-sm text-muted-foreground">&ldquo;{testimonial.texto}&rdquo;</p>
          </Card>
        ))}
      </Stagger>
    </section>
  );
}
