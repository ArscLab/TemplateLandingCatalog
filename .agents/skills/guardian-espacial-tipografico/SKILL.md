---
name: guardian-espacial-tipografico
description: Reglas obligatorias de espaciado, color y tipografía para todo el proyecto. Usar SIEMPRE al escribir className, definir tokens o tocar textos - restringe el espaciado a la escala 4/8pt de Tailwind (prohibidos valores arbitrarios), obliga variables semánticas de color (bg-background, border-border) en lugar de hex para soportar modo oscuro, y aplica jerarquía y contraste tipográfico estrictos.
---

# Guardián Espacial y Tipográfico

Consistencia visual matemática + soporte de temas. El orquestador verifica estas
reglas con grep tras cada paso: `w-[13px]` o un `#hex` en un className hacen fallar
el paso.

## 1. Escala espacial 4/8pt estricta

- SOLO valores de la escala de Tailwind: `p-1/2/3/4/6/8/10/12/16/20/24…`
  (múltiplos de 4px; 8px para ritmo de bloques).
- **Prohibidos los valores arbitrarios con unidad:** `w-[13px]`, `mt-[7px]`,
  `gap-[18px]`, `text-[15px]`. Si "necesitás" 13px, la respuesta es 12 o 16.
- Alturas/anchos especiales van a tokens del tema (extend en Tailwind), nunca inline.
- Ritmo vertical entre secciones: consistente en todo el sitio (p. ej. `py-16 md:py-24`),
  definido UNA vez y reutilizado.

## 2. Color exclusivamente semántico (dual-theme by design)

- En componentes SOLO variables semánticas: `bg-background`, `text-foreground`,
  `text-muted-foreground`, `border-border`, `bg-card`, `bg-primary`,
  `text-primary-foreground`, `ring-ring`, `bg-destructive`…
- **Prohibido hex, rgb() u oklch() en className o en style.** Los valores crudos viven
  ÚNICAMENTE en `globals.css`/`tokens.css` bajo `:root`/`[data-theme="light"]` y
  `[data-theme="dark"]`.
- Todo par texto/fondo usado cumple **contraste AA** en AMBOS temas (verificado en la
  tabla de tokens del LDD). Ningún componente "conoce" el tema activo.

## 3. Jerarquía y contraste tipográfico

- `font-family` existe SOLO en tokens/fonts (fuente única de verdad); en componentes
  se usa `font-sans` / `font-display`. Prohibido declarar familias en componentes.
- Escala tipográfica cerrada (la del LDD): cada nivel con tamaño, line-height y peso
  asignados. No inventar tamaños intermedios.
- Jerarquía por CONTRASTE, no solo por tamaño: peso (`font-semibold` vs `font-normal`)
  y color (`text-foreground` vs `text-muted-foreground`) diferencian niveles.
- Longitud de línea legible en prosa: `max-w-prose` o `max-w-[65ch]`-equivalente vía
  token (no arbitrario inline).

## Checklist antes de cerrar el paso

1. `grep -rn "\[.*px\]" src/components src/app` → cero resultados con unidad.
2. `grep -rn "#[0-9a-fA-F]" src/components src/app` → cero hex fuera de tokens.
3. ¿El componente se ve correcto en `data-theme="dark"` sin tocarlo? → debe.
4. `npm run check:tokens` en verde.
