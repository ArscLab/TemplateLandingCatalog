Prompt 14/21 — Cómo funciona + Diferenciales + Testimonios + FAQ (skin, SEC-04/05/06/07)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Catálogo destacado final (13). Ahora las 4 secciones de contenido a skin final, con el Accordion accesible real (CMP-05) para FAQ. Cubre SEC-04,05,06,07, CMP-05 Accordion, ANM-09 (expand), TXT-030-069.
- Leé CLAUDE.md + design-system/MASTER.md + ARQUITECTURA.md. Skills:
  * arquitectura-headless, guardian-espacial-tipografico.
  * design-engineer-motion (ANM-09 expand; accordion teclado; reveal/stagger reuso).
  * ui-ux-pro-max: `... search.py "pasos features testimonios faq acordeón oscuro" --domain style --stack react`.

PRECONDICIÓN
- Suites verdes.

OBJETIVO
- 4 secciones pulidas con reveal/stagger; FAQ con Radix Accordion (single collapsible, primero abierto, teclado, aria-expanded, expand animado ANM-09).

PAYLOAD (TXT verbatim — ya en content; verificá render)
- SEC-04 (CNT-07): título "Comprar tu auto es simple" (TXT-030); pasos 1 "Busca y filtra"/"Encuentra el auto ideal por marca, año, precio y kilometraje." (031/032), 2 "Revisa la ficha"/"Fotos grandes, datos completos y estado real de cada unidad." (033/034), 3 "Consulta por WhatsApp"/"Un toque y hablas con un asesor sobre ese auto exacto." (035/036). Línea conectora sutil desktop.
- SEC-05 (CNT-08): "Por qué elegir Vértice" (TXT-040) + 4 features (041-048) con icono en contenedor bg-muted redondeado.
- SEC-06 (CNT-09): 3 testimonios (050-055) con Avatar determinístico, nombre, ubicación, estrellas (rating), cita. 3 col desktop / apilado o carrusel mobile.
- SEC-07 (CNT-10): faqTitulo + Accordion de 5 (060-069), primero abierto, max-w-3xl centrado.

PLAN DE ARCHIVOS
- src/components/ui/Accordion.tsx (CMP-05, 'use client') — Radix Accordion type single collapsible defaultValue primer item. Trigger: pregunta + chevron que rota. Content animado en altura vía Radix data-state + CSS (ANM-09) o Framer; reduced-motion → sin animación de altura. aria-expanded, headings correctos.
- blocks/HowItWorks.tsx (actualizar) — skin final, Reveal + Stagger, línea conectora desktop (decorativa, border).
- blocks/Differentiators.tsx (actualizar) — skin final, iconos en contenedor redondeado, Stagger.
- blocks/Testimonials.tsx (actualizar) — skin final, Card + Avatar + estrellas (lucide Star con relleno por rating), Stagger.
- blocks/Faq.tsx (actualizar) — usa Accordion.

INSTRUCCIONES
1. Accordion.tsx con Radix; verificá teclado (Enter/Espacio abre/cierra, Tab navega), aria-expanded, solo el seleccionado expandido (single).
2. Actualizá las 4 secciones a skin final con Reveal/Stagger.
3. Estrellas: rating→N estrellas llenas; aria-label "Calificación 5 de 5".
4. Ampliá e2e: SEC-04 exactamente 3 pasos numerados; SEC-05 4 features; SEC-06 3 testimonios con avatar (mismo seed→mismo avatar, verificable por atributo); SEC-07 accordion navegable por teclado + aria-expanded correcto (abrir uno cierra el default). Screenshots de las 4 en 3 bp × 2 temas; reduced-motion → expand sin animación de altura.
5. Suites verdes.

QUÉ NO HACER
- Lista blanca: Accordion.tsx, HowItWorks.tsx, Differentiators.tsx, Testimonials.tsx, Faq.tsx, e2e updates.
- PROHIBIDO: animar height con layout thrash (usá técnica de Radix/transform), múltiples items abiertos (es single), hex en className, tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- 4 secciones skin final; FAQ accordion accesible (teclado, aria-expanded, primero abierto, single). Reveal/stagger presentes; reduced-motion respetado.
- e2e/a11y/tokens/content/lint/typecheck verdes; screenshots actualizados.
- CLAUDE.md §3 (secciones de contenido + Accordion), §8. Commit: `git commit -m "Step 014: secciones-contenido-accordion"`.

RUNBOOK
- Accordion no navega por teclado → usá Radix Accordion nativo, no divs; no override de tabindex.
- Expand con salto → animá con grid-rows/transform, no height:auto directo; Radix da data-state para CSS.
- Estrellas parciales (4.9 es de stats, no testimonios) → testimonios usan enteros (rating 5).
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: pasos con conector, features con iconos, testimonios con avatares/estrellas, FAQ accordion. Teclado en FAQ probado. Suites verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
