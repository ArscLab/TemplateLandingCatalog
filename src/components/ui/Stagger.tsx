"use client";

import { Children, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { revealTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

type StaggerProps = {
  children: ReactNode;
  /** Clases del contenedor (normalmente el grid). */
  className?: string;
  /** Clases de cada wrapper de item (p.ej. "h-full" para grids de cards). */
  itemClassName?: string;
  /** Retardo entre items en segundos (ANM-02: 60ms). */
  step?: number;
};

/* CMP (ANM-02) — Stagger. Revela sus hijos escalonadamente (60ms/item) al
   entrar en viewport (una vez): cada item hace opacity 0→1 y translateY 16→0
   con spring (SOLO transform/opacity). Bajo prefers-reduced-motion no hay
   traslación ni escalonado: todos aparecen a la vez. La variante `hidden` del
   item es estable (siempre y:16) para no romper la hidratación (el SSR no conoce
   reduced-motion); el respeto a la preferencia vive en el escalonado del
   contenedor (staggerChildren 0) y en la transición del item (ver
   `revealTransition`). El contenedor puede ser el propio grid; cada hijo se
   envuelve en un motion.div (item del grid). */
export function Stagger({ children, className, itemClassName, step = 0.06 }: StaggerProps) {
  const reduced = useReducedMotion() ?? false;
  const items = Children.toArray(children);

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        visible: { transition: { staggerChildren: reduced ? 0 : step } },
      }}
    >
      {items.map((child, i) => (
        <motion.div
          key={i}
          className={cn(itemClassName)}
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: { opacity: 1, y: 0, transition: revealTransition(reduced) },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
