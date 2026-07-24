import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge no conoce las escalas de tipografía propias del design system
 * (`tailwind.config.ts` → `fontSize`: display/h1/h2/h3). Sin registrarlas, trata
 * `text-h3` como un `text-<color>` y, al combinar clases, ELIMINA el color real
 * (p.ej. `cn("text-foreground", "text-h3")` perdía `text-foreground` y el texto
 * quedaba con color heredado — falla de contraste AA detectada por axe en WebKit
 * dark sobre el precio del catálogo). Al declararlas en el grupo `font-size`,
 * dejan de colisionar con los colores y ambos sobreviven.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "h1", "h2", "h3"] }],
    },
  },
});

export function cn(...i: ClassValue[]) {
  return twMerge(clsx(i));
}
