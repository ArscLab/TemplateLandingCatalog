Prompt 10/18 — Migración grupo D: catálogo /vehiculos + /vehiculos/[slug] + Related  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Migrás las rutas de catálogo y detalle. Consulta en las page.tsx RSC; filtros/orden/labels intactos.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, §1.8, migration-map) referencia. `graphify query "vehiculos page slug Related filterVehiculos labels"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: la lógica de filtros/orden (`filterVehiculos`) y los labels renderizan idénticos; `shots/` + suite detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–C migrados.

OBJETIVO
Migrar `(frontend)/vehiculos/page.tsx` (lista + uiLabels + marcas para filtros), `(frontend)/vehiculos/[slug]/page.tsx` (vehículo + uiLabels + site para WhatsApp/spec), `blocks/Related.tsx` (relacionados por misma marca/estado + sectionHeadings.relacionadosTitulo).

CONSULTAS LITERALES
`/vehiculos/page.tsx` (RSC):
  const [lista, uiLabels, marcas] = await Promise.all([
    payload.find({ collection:'vehiculos', where:{ _status:{ equals:'published' } }, sort: /* mismo default de Fase 1, p.ej. '-fechaPublicado' */, limit:1000 }),
    payload.findGlobal({ slug:'uiLabels' }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
  ])
  // El filtrado/orden por querystring sigue haciéndose con filterVehiculos() del cliente/servidor como hoy, sobre lista.docs.
  // catalogoContador: interpolá el token {n} en el RSC (uiLabels.catalogoContador.replace('{n}', String(count))).
`/vehiculos/[slug]/page.tsx` (RSC):
  const res = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: params.slug }, _status:{ equals:'published' } }, limit:1 })
  const vehiculo = res.docs[0]; if (!vehiculo) notFound()
  const [uiLabels, site] = await Promise.all([ payload.findGlobal({slug:'uiLabels'}), payload.findGlobal({slug:'site'}) ])
  // spec labels desde uiLabels.specLabel*; estado/transmision labels desde uiLabels.estadoLabels/transmisionLabels; WhatsApp desde site (interpolá {modelo}/{id} como hoy).
`Related` (desde [slug]/page.tsx):
  const relacionados = await payload.find({ collection:'vehiculos', where:{ marca:{ equals: vehiculo.marca?.id ?? vehiculo.marca }, _status:{ equals:'published' }, id:{ not_equals: vehiculo.id } }, limit: /* mismo límite Fase 1 */ })
  const headings = await payload.findGlobal({ slug:'sectionHeadings' }) // relacionadosTitulo
  // pasá relacionados.docs + relacionadosTitulo con shape idéntico.

Interpolaciones que se mueven al RSC (antes eran funciones/tokens): `catalogoContador` ({n}), WhatsApp mensaje ({modelo}/{id}), metaDetalle* (se cierran en Prompt 11). Mantené el resultado EXACTO.

INSTRUCCIONES
1. graphify: shape de props de la lista, la card, el detalle, Related; confirmá el sort default y la firma de filterVehiculos. 2. Migrá las 2 rutas + Related a getPayload. 3. Quitá imports de valores de content en esas rutas/bloque; tipá con payload-types. 4. Verificá filtros por querystring, orden, contador, chips, estados vacíos (catalogoFiltroVacio si 0 resultados). 5. `npm run dev`: catálogo + un detalle + related. 6. Screenshots `/vehiculos` y un `/vehiculos/[slug]` vs `shots/`. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No cambies filterVehiculos, ni el orden, ni labels, ni el markup. No consultes en hojas. No `fetch('/api')`.
- No migres SEO/sitemap/legales (Prompt 11). Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para catálogo/detalle/related contra render Payload.
- Specs Fase 1 (catalog, detalle) + smoke verdes; filtros/orden/contador idénticos; estado vacío correcto.
- Screenshots `/vehiculos` y detalle sin diff vs `shots/`. grep: cero `fetch('/api')`. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- detalle 404 en slug válido → filtro `_status` o slug mal → revisá where; confirmá seed published.
- contador con "{n}" literal → falta el replace del token → interpolá en RSC.
- relacionados incluye el propio vehículo → falta `id not_equals` → agregalo.
- relación marca como id vs objeto → normalizá `vehiculo.marca?.id ?? vehiculo.marca`.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs catálogo/detalle + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 031: 031-migracion-grupoD-catalogo-detalle-related`. Reporte honesto.
