import type { Transition, Variants } from "framer-motion";

/* LIB — presets de movimiento con física de resorte (spring). Fuente única de
   los parámetros de animación del sitio para que todas las secciones/among
   componentes se muevan igual. Objetos planos (sin hooks): los pueden importar
   tanto Server como Client Components; el respeto a `prefers-reduced-motion` se
   resuelve en el componente cliente con `useReducedMotion()` de Framer. */

export const spring = {
  // ANM-01 — reveal de entrada de secciones (opacity/translateY).
  reveal: { type: "spring", stiffness: 120, damping: 20 },
  // Hover de cards (elevación/scale sutil).
  cardHover: { type: "spring", stiffness: 300, damping: 24 },
  // Modales y menús (drawer, dialog).
  modalMenu: { type: "spring", stiffness: 260, damping: 30, mass: 1 },
} as const satisfies Record<string, Transition>;

/* Variantes de ANM-01. Con `reduced` (prefers-reduced-motion) el estado oculto
   NO desplaza (y: 0): sólo queda el fundido de opacidad, que es aceptable y
   evita cualquier movimiento de traslación. */
export function revealVariants(reduced: boolean): Variants {
  return {
    hidden: { opacity: 0, y: reduced ? 0 : 16 },
    visible: { opacity: 1, y: 0 },
  };
}
