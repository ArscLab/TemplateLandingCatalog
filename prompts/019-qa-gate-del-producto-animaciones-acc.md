Prompt 19/21 — QA GATE del producto: animaciones, accesibilidad, Lighthouse  [CAPACIDAD: ALTO]

CONTEXTO
- El producto está completo en features (12-18). Este gate verifica las capas transversales: TODAS las animaciones (ANM-01..11) con prefers-reduced-motion, axe cero en todas las vistas/estados, y los budgets de Lighthouse del §10 contra el build. Corrige lo que falle.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: webapp-testing; design-engineer-motion (auditar movimiento); ui-ux-pro-max validación UX final `... search.py "auditoría performance accesibilidad motion" --domain ux --stack react`.

PRECONDICIÓN
- Todas las suites deben correr. Este prompt las endurece.

OBJETIVO
- Auditar y dejar en verde: ANM-01..11 (comportamiento normal y reduced-motion), axe cero serias/críticas en todas las vistas y estados (menús/modales/drawer/accordion abiertos, ambos temas), Lighthouse Perf≥90/A11y≥95/BP≥95/SEO≥95 mobile contra next build && next start.

INSTRUCCIONES
1. Auditoría de animaciones (tabla §6). Para cada ANM verificá disparador, props (solo transform/opacity), y reduced-motion:
   ANM-01 reveal, 02 stagger, 03 lift card, 04 mobile menu, 05 modal, 06 galería, 07 pulso flotante, 08 cambio tema, 09 accordion, 10 contador, 11 shimmer skeleton.
   E2E con emulación prefers-reduced-motion: reveal sin translate, stagger sin delay, lift solo shadow, menú/modal fade, galería corte directo, flotante sin pulso, accordion sin animación de altura, contador valor directo, shimmer estático.
2. Verificá que ninguna animación anima layout (solo transform/opacity); cero jank.
3. axe (test:a11y) en: home (ambos temas), /vehiculos (con drawer de filtros abierto), detalle (galería), formularios (con errores visibles), menú mobile abierto, modal tasación abierto, accordion abierto. Cero serias/críticas.
4. Teclado completo: nav, menú, filtros, galería, accordion, formularios; focus-visible siempre; skip-link funciona.
5. Lighthouse CI: `npm run build && npm run test:lh` (lhci autorun contra start). Asegurá budgets. Optimizá si falta: JS inicial home ≤130KB gz, CSS ≤40KB gz; RSC-first (solo las hojas listadas son client); dynamic import de Gallery/Modal; next/font preload; imágenes/renders con dimensión (CLS 0).
6. Core Web Vitals: LCP<2.5s, CLS<0.1, INP<200ms (Lighthouse + asserts).
7. Corregí cada hallazgo; reejecutá hasta verde.

QUÉ NO HACER
- PROHIBIDO: bajar budgets para pasar, desactivar reglas de axe sin justificación documentada, agregar features nuevas, tocar (payload)/collections. Solo hardening.

CRITERIO DE ACEPTACIÓN
- ANM-01..11 correctas y con reduced-motion verificadas por e2e. axe cero serias/críticas en todas las vistas/estados/temas. Lighthouse Perf≥90/A11y≥95/BP≥95/SEO≥95. CWV dentro de budget.
- test:e2e + test:a11y + test:lh + tokens + content + lint + typecheck TODOS verdes.
- CLAUDE.md §7 (gate producto), §10-equivalente (budgets cumplidos), §8. Commit: `git commit -m "Step 019: qa-gate-producto-motion-a11y-lh"`.

RUNBOOK
- Perf <90 → revisá JS client innecesario (clientización de más), dynamic import, tamaño de renders SVG; medí bundle con next build output.
- CLS >0.1 → renders/galería sin aspect-ratio; fuente sin size-adjust/preload.
- axe contraste → usá el token correcto por tema (los del LDD son AA).
- reduced-motion no respetado en alguna ANM → agregá el guard useReducedMotion/@media.
- ANTI-THRASHING: máx 3 intentos por hallazgo; si uno resiste, PENDIENTE CRÍTICO documentado.

AUTOVALIDACIÓN Y CIERRE
- Todas las suites verdes; budgets cumplidos; reduced-motion en las 11 ANM; axe 0. CLAUDE.md actualizado. Commit exacto. Reporte honesto con números de Lighthouse.
