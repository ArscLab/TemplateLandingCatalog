Prompt 11/21 — QA GATE del esqueleto navegable  [CAPACIDAD: ALTO]

CONTEXTO
- El esqueleto completo existe: shell + home (8 secciones) + rutas catálogo/detalle/auxiliares, todo estructural (01-10). Este prompt NO agrega features: verifica que el esqueleto está sólido antes de empezar el skin.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: webapp-testing; ui-ux-pro-max validación UX `... search.py "auditoría accesibilidad responsive" --domain ux --stack react`.

PRECONDICIÓN
- Todas las suites deben poder correr. Si algo falla, este prompt lo corrige (es su trabajo).

OBJETIVO
- Regresión completa del esqueleto: smoke en 3 breakpoints × 2 temas, axe en ambos temas con menú abierto, check:content, check:tokens, paridad responsive (cero scroll horizontal), revisión visual de screenshots contra los wireframes del LDD. Corregir toda regresión.

INSTRUCCIONES
1. Ejecutá y dejá en verde: `npm run lint`, `npm run typecheck`, `npm run check:tokens`, `npm run check:content`, `npm run test:e2e:smoke`, `npm run test:a11y`.
2. Generá el set completo de screenshots por sección×breakpoint×tema (home 8 secciones + navbar + footer + /vehiculos + detalle) en shots/. ABRÍ y MIRÁ cada uno.
3. Checklist visual literal (marcá cada uno):
   [ ] Hero: H1, subheadline, buscador (placeholder) y CTA visibles sin scroll en 1440×900.
   [ ] TrustBar: 4 métricas con etiqueta, 2×2 mobile / fila desktop.
   [ ] FeaturedCatalog: ≥6 cards con estado/precio/año/km/transmisión; grid 1/2/3.
   [ ] HowItWorks: 3 pasos numerados con icono/título/texto.
   [ ] Differentiators: 4 features con icono/título/texto.
   [ ] Testimonials: 3 con avatar determinístico/nombre/ubicación/estrellas/cita.
   [ ] Faq: 5 preguntas visibles.
   [ ] ContactCta: título/subtítulo/placeholder form/alternativa WhatsApp.
   [ ] Footer: 4 columnas / apilado, copyright con año.
   [ ] /vehiculos: grid + contador coincide; filtro por URL funciona.
   [ ] Detalle: galería + ficha (precio/badge/specs/desc/WhatsApp) + relacionados.
   [ ] Ambos temas AA; sin scroll horizontal en 320/390/768/1440/1920.
4. Paridad responsive: assert e2e de scrollWidth<=clientWidth en cada breakpoint para /, /vehiculos, detalle.
5. Verificá contraste AA de textos clave en ambos temas (axe cubre; revisá manual los grises muted).
6. Corregí cada hallazgo. Reejecutá hasta verde total.

QUÉ NO HACER
- PROHIBIDO: agregar features nuevas (skin/anim/forms van después), tapar fallos con skips, tocar (payload)/collections. Solo correcciones de regresión del esqueleto.

CRITERIO DE ACEPTACIÓN
- lint/typecheck/tokens/content/smoke/a11y TODOS verdes. Set completo de screenshots revisado; checklist visual 100% ok. Cero scroll horizontal en los 5 anchos.
- CLAUDE.md §7 (estado del arnés), §3 (esqueleto verificado), §8. Commit: `git commit -m "Step 011: qa-gate-esqueleto"`.

RUNBOOK
- axe: contraste muted-foreground → verificá que uses el token correcto por tema; los del LDD son AA.
- Screenshot no coincide con wireframe → ajustá layout (orden, columnas) sin agregar skin.
- Scroll horizontal → localizá el elemento con overflow (DevTools) y acotá con max-w/overflow-hidden puntual.
- ANTI-THRASHING: máx 3 intentos por hallazgo; si uno resiste, PENDIENTE CRÍTICO en CLAUDE.md y seguí con los demás.

AUTOVALIDACIÓN Y CIERRE
- Todas las suites verdes; checklist visual completo; paridad responsive. CLAUDE.md §7 actualizado con el estado del gate. Commit exacto. Reporte honesto (cualquier PENDIENTE CRÍTICO explícito).
