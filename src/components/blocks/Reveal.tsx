"use client";

import type { ComponentPropsWithoutRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { revealVariants, spring } from "@/lib/motion";

type RevealProps = ComponentPropsWithoutRef<typeof motion.div> & {
  /** Retardo de entrada en segundos (para escalonar bloques). Se ignora bajo
   *  prefers-reduced-motion. */
  delay?: number;
};

/* ANM-01 — Reveal reutilizable. Envuelve cualquier bloque y lo revela al entrar
   en viewport (una sola vez): opacity 0→1 y translateY 16→0 con spring. Anima
   SOLO transform/opacity (nunca layout). Respeta prefers-reduced-motion vía
   `useReducedMotion()`: sin traslación ni delay, sólo el fundido. */
export function Reveal({ children, delay = 0, ...props }: RevealProps) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      data-reveal=""
      variants={revealVariants(reduced)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...spring.reveal, delay: reduced ? 0 : delay }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
