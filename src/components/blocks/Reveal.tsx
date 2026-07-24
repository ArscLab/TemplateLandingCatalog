"use client";

import type { ComponentPropsWithoutRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { revealVariants, revealTransition } from "@/lib/motion";

type RevealProps = ComponentPropsWithoutRef<typeof motion.div> & {
  /** Retardo de entrada en segundos (para escalonar bloques). Se ignora bajo
   *  prefers-reduced-motion. */
  delay?: number;
  /** Contenido above-the-fold (hero): se renderiza VISIBLE desde el SSR, sin el
   *  gating `opacity:0` que Framer serializa con `initial="hidden"`. Ese gating
   *  esconde el contenido hasta que hidrata el bundle de Framer y retrasa la
   *  aparición del contenido del hero. En modo eager no hay entrada
   *  JS-dependiente: el bloque pinta en el primer paint. Mantiene `data-reveal`
   *  para las verificaciones. */
  eager?: boolean;
};

/* ANM-01 — Reveal reutilizable. Envuelve cualquier bloque y lo revela al entrar
   en viewport (una sola vez): opacity 0→1 y translateY 16→0 con spring. Anima
   SOLO transform/opacity (nunca layout). Respeta prefers-reduced-motion vía
   `useReducedMotion()`: la variante `hidden` es estable (sin mismatch en SSR) y
   bajo reduced-motion la transición no desplaza ni escalona, sólo funde.
   `eager` desactiva el gating de opacidad para el contenido above-the-fold
   (protege el LCP): pinta visible desde el SSR, sin animación de entrada. */
export function Reveal({ children, delay = 0, eager = false, ...props }: RevealProps) {
  const reduced = useReducedMotion() ?? false;

  if (eager) {
    return (
      <motion.div data-reveal="" {...props}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      data-reveal=""
      variants={revealVariants()}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={revealTransition(reduced, delay)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
