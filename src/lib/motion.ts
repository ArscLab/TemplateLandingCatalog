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

/* Variantes de ANM-01. El estado `hidden` es IDÉNTICO con o sin reduced-motion
   (siempre y:16) para que el HTML que Framer serializa en el SSR —donde
   useReducedMotion() es false— coincida con el primer render del cliente —donde
   puede ser true—: así no hay hydration mismatch (mismo criterio que Gallery).
   El respeto a prefers-reduced-motion se resuelve en la TRANSICIÓN, no en la
   variante (ver `revealTransition`). */
export function revealVariants(): Variants {
  return {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
  };
}

/* Transición de ANM-01/02. Bajo prefers-reduced-motion la traslación es
   instantánea (y sin duración → el elemento ya está en y:0 antes de que la
   opacidad suba, así el fundido no exhibe ningún desplazamiento visible); en
   modo normal usa el spring de reveal con el retardo opcional del escalonado. */
export function revealTransition(reduced: boolean, delay = 0): Transition {
  return reduced
    ? { opacity: { duration: 0.25, ease: "easeOut" }, y: { duration: 0 } }
    : { ...spring.reveal, delay };
}
