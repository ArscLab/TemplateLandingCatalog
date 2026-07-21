"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Galeria } from "@/content/vehiculos";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { cn } from "@/lib/utils";

/* CMP-16 — Gallery. Imagen principal (VehicleRender, relación 4:3 fija → CLS 0)
   + thumbs. Navegación por flechas, teclado ←/→, swipe (pointer) y click en
   thumb. Transición slide ANM-06 (translateX ±100% + opacity, según dirección);
   bajo prefers-reduced-motion → corte por opacidad, sin desplazamiento. Una sola
   imagen → sin controles ni thumbs. role="group" aria-roledescription="galería";
   flechas y thumbs con label; thumb activo con aria-current. */

/* El estado `center` es IDÉNTICO con o sin reduced-motion (siempre x:0) para que
   el primer render (con `initial={false}`) coincida entre server —donde
   useReducedMotion() es false— y client —donde puede ser true—: así no hay
   hydration mismatch. Sólo cambian enter/exit: bajo reduced-motion no desplazan
   (corte por opacidad), sin translateX. */
function slideVariants(reduced: boolean): Variants {
  return {
    enter: (dir: number) =>
      reduced ? { opacity: 0 } : { x: dir > 0 ? "100%" : "-100%", opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: (dir: number) =>
      reduced ? { opacity: 0 } : { x: dir > 0 ? "-100%" : "100%", opacity: 0 },
  };
}

const arrowClasses =
  "absolute top-1/2 z-flotante inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/80 text-foreground shadow-md backdrop-blur transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]";

export function Gallery({ galeria }: { galeria: Galeria[] }) {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const reduced = useReducedMotion();
  const pointerStartX = useRef<number | null>(null);

  const total = galeria.length;
  const single = total <= 1;
  const actual = galeria[index] ?? galeria[0];
  if (!actual) return null;

  function goTo(next: number, dir: number) {
    const wrapped = (next + total) % total;
    setState([wrapped, dir]);
  }
  const prev = () => goTo(index - 1, -1);
  const next = () => goTo(index + 1, 1);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (single) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  }

  // Swipe horizontal por pointer: mide en pointerup con un umbral. No hace
  // preventDefault → no bloquea el scroll vertical.
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStartX.current = event.clientX;
  }
  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (single || pointerStartX.current === null) return;
    const dx = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (dx <= -40) next();
    else if (dx >= 40) prev();
  }

  return (
    <div
      className="flex flex-col gap-3"
      role="group"
      aria-roledescription="galería"
      aria-label="Galería de fotos del vehículo"
    >
      <div
        className="relative aspect-[4/3] select-none overflow-hidden rounded-lg border border-border bg-card"
        tabIndex={single ? undefined : 0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={actual.seed}
            custom={direction}
            variants={slideVariants(!!reduced)}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
            className="absolute inset-0"
          >
            <VehicleRender
              carroceria={actual.carroceria}
              color={actual.color}
              seed={actual.seed}
              alt={actual.alt}
              className="h-full w-full rounded-none border-0"
            />
          </motion.div>
        </AnimatePresence>

        {!single && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={prev}
              className={cn(arrowClasses, "left-3")}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Foto siguiente"
              onClick={next}
              className={cn(arrowClasses, "right-3")}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {!single && (
        <ul className="grid grid-cols-4 gap-3" role="list">
          {galeria.map((foto, i) => {
            const activo = i === index;
            return (
              <li key={foto.seed}>
                <button
                  type="button"
                  aria-label={`Ver foto ${i + 1} de ${total}`}
                  aria-current={activo ? "true" : undefined}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  className={cn(
                    "block w-full overflow-hidden rounded-md border-2 transition-colors duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    activo ? "border-primary" : "border-transparent hover:border-border",
                  )}
                >
                  <VehicleRender
                    carroceria={foto.carroceria}
                    color={foto.color}
                    seed={foto.seed}
                    alt={foto.alt}
                    className="rounded-none border-0"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
