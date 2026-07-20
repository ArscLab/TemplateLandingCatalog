---
name: arquitectura-headless
description: Reglas obligatorias de estructura, accesibilidad y código limpio para todo código de UI en este proyecto. Usar SIEMPRE antes de escribir o modificar componentes, páginas o estilos - fuerza Tailwind CSS exclusivo con shadcn/ui y Radix, prohíbe CSS personalizado o en línea, exige diseño mobile-first y accesibilidad nativa.
---

# Arquitectura Headless y Mobile-First

Reglas duras para TODO el código de UI de este proyecto. El orquestador del pipeline
las verifica mecánicamente después de cada paso: violarlas invalida el paso.

## 1. Tailwind exclusivo + componentes base

- Todo estilo se expresa con **utilidades de Tailwind CSS**. Prohibido:
  - Archivos `.css` nuevos (solo existen `globals.css` / `tokens.css` / `fonts.css`).
  - Estilos en línea con literales: `style={{ color: '#fff' }}`, `style={{ padding: '12px' }}`.
    (Los *motion values* de Framer Motion en `style` sí están permitidos.)
  - CSS-in-JS, styled-components o `@apply` masivo para "inventar" un sistema paralelo.
- Los componentes interactivos se construyen sobre **primitivas accesibles**:
  shadcn/ui + Radix UI (Dialog, Popover, Accordion, Tabs, Select…). No reimplementar
  a mano lo que Radix ya resuelve con teclado + ARIA correctos.

## 2. Mobile-first real

- Diseñá primero para **390px**; las clases sin prefijo son el estado mobile y los
  prefijos `md:` / `lg:` agregan la versión tablet/desktop — nunca al revés.
- Cero scroll horizontal en cualquier viewport (verificalo en 320px también).
- Targets táctiles ≥ 44px (`min-h-11`, `py-3 px-4`…).

## 3. Accesibilidad nativa (a11y)

- HTML semántico: landmarks (`header/nav/main/section/footer`), un solo `h1`,
  jerarquía real de headings.
- Todo control con nombre accesible: `label` real en inputs, `aria-label` en
  botones-icono, `alt` en toda imagen.
- Foco visible siempre (`focus-visible:ring-…` del sistema), navegación completa
  por teclado, `aria-expanded`/`aria-controls` en disclosures.

## Checklist antes de cerrar cualquier paso de UI

1. ¿Hay algún `.css` fuera de globals/tokens/fonts? → eliminalo.
2. ¿Hay `style={{ … }}` con colores/px literales? → convertilo a clases.
3. ¿Se ve terminado a 390px SIN tocar nada más? → si no, arreglá mobile primero.
4. `npm run check:tokens` y navegación por teclado del componente nuevo → en verde.
