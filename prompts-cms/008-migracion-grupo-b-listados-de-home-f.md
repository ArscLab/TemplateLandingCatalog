Prompt 08/18 — Migración grupo B: listados de home (FeaturedCatalog, HowItWorks, Differentiators, Testimonials, Faq)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Sigue la migración de home: las secciones de listado. Consulta SOLO en home `page.tsx`; bloques con shape de props idéntico.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, migration-map) referencia. `graphify query "FeaturedCatalog HowItWorks Differentiators Testimonials Faq props"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; sin cambios visuales/texto; `shots/` + suite Fase 1 detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. (El grupo A ya migrado.)

OBJETIVO
Migrar `FeaturedCatalog` (vehiculos destacados + marcas), `HowItWorks` (steps + sectionHeadings.stepsTitulo), `Differentiators` (features + sectionHeadings.featuresTitulo), `Testimonials` (testimonials + testimonialsTitulo), `Faq` (faq + faqTitulo). Consulta en home `page.tsx`, props hacia abajo.

CONSULTAS LITERALES (en home page.tsx, junto a las del grupo A)
  const [destacados, marcas, steps, features, testimonials, faq, headings] = await Promise.all([
    payload.find({ collection:'vehiculos', where:{ destacado:{ equals:true }, _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
    payload.find({ collection:'steps', sort:'order', limit:100 }),
    payload.find({ collection:'features', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'testimonials', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'faq', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.findGlobal({ slug:'sectionHeadings' }),
  ])
  // Pasá a cada bloque: FeaturedCatalog(destacados.docs, marcas.docs, headings.catalogoDestacado*), HowItWorks(steps.docs, headings.stepsTitulo), Differentiators(features.docs, headings.featuresTitulo), Testimonials(testimonials.docs, headings.testimonialsTitulo), Faq(faq.docs, headings.faqTitulo).
  // Si tu versión usa `status` explícito en vez de `_status`, ajustá el where (documentado en Prompt 02).

Estado vacío: preservá el fallback exacto de Fase 1 — si `destacados.docs.length===0`, el bloque muestra `catalogoDestacadoVacio` (TXT-022) igual que hoy. No cambies esa lógica de render.

INSTRUCCIONES
1. graphify: shapes de props exactos. 2. Agregá las consultas a home page.tsx. 3. Quitá los imports de valores de `src/content` en los 5 bloques; tipá con payload-types. 4. Verificá que `icono` (features/steps) sigue mapeándose por nombre lucide como hoy. 5. `npm run dev`, revisá las 5 secciones. 6. Screenshots de home vs `shots/`: sin diff. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No toques catálogo/detalle/forms/legales (van después). No cambies estilos/textos/orden/props.
- No consultes en hojas. No `fetch('/api')`. Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para estas secciones contra render Payload.
- Specs Fase 1 relevantes (featured, content-sections) + smoke verdes.
- Screenshots home sin diff vs `shots/`. grep: cero `fetch('/api')` nuevo; bloques sin imports de valores de content. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- destacados vacío pero había 12 → filtro `destacado`/`_status` mal → revisá el where y el mecanismo status de tu versión.
- icono roto → el bloque esperaba string y recibe objeto → asegurá que `icono` llega como el nombre lucide string.
- orden distinto → falta `sort:'order'` o `order` mal sembrado → revisá seed (order=índice).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 029: 029-migracion-grupoB-listados-home`. Reporte honesto.
