Prompt 11/18 — Migración grupo E: legales + not-found + sitemap + OG + metadata (error.tsx fixture)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Última migración de rutas: legales, not-found, y todo lo SEO (sitemap, opengraph-image, generateMetadata). `error.tsx` (client boundary) NO se migra: mantiene fixture `src/content/errors.ts` por diseño.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4.6, §1.1, §1.5, §1.9) referencia. `graphify query "privacidad terminos not-found sitemap opengraph metadata errors"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en server (page/route/metadata/sitemap/OG son server), cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: metas, URLs y textos legales IDÉNTICOS; `shots/` + suite + seo spec detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–D migrados.

OBJETIVO
Migrar `/privacidad` y `/terminos` (legal), `not-found.tsx` (errorPages), `sitemap.ts` (vehiculos published + site), `opengraph-image.tsx` (site.seo), y `generateMetadata` de home/catálogo/detalle/gracias/privacidad/terminos (site.seo con interpolación de tokens en RSC). Dejar `error.tsx` con fixture y documentar la excepción.

CONSULTAS LITERALES
`/privacidad/page.tsx` y `/terminos/page.tsx` (RSC):
  const legal = await payload.findGlobal({ slug:'legal' })
  // usa legal.actualizadoLabel + legal.privacidad.{titulo,actualizado,cuerpo[]} (cuerpo = array de {parrafo}; renderizá cada parrafo como hoy renderizabas cada string de cuerpo:string[]).
`not-found.tsx` (RSC — es server en Next):
  const errorPages = await payload.findGlobal({ slug:'errorPages' })
  // notFoundTitulo/notFoundTexto/volverAlInicio con el mismo shape.
`sitemap.ts` (server):
  const payload = await getPayload({ config })
  const vehiculos = await payload.find({ collection:'vehiculos', where:{ _status:{ equals:'published' } }, limit:1000 })
  // construí URLs con NEXT_PUBLIC_SERVER_URL + slugs, igual que hoy.
`opengraph-image.tsx` (server): const site = await payload.findGlobal({ slug:'site' }) // usa site.seo.ogClaim etc.
`generateMetadata` (cada ruta): traé site.seo y resolvé los patrones con tokens:
  - detalle: metaDetalleTitulo.replace('{modelo}', v.modelo).replace('{anio}', String(v.anio)); metaDetalleDescripcion.replace('{modelo}',…).replace('{anio}',…).replace('{km}', formatKm(v.kilometraje)).replace('{transmision}', labelTransmision) — MISMO resultado que la función de Fase 1.
  - home/catalogo/gracias/privacidad/terminos: usar los meta* directos.

EXCEPCIÓN error.tsx (§4.6): `error.tsx` es `'use client'` (requerido por Next) y NO puede llamar getPayload. Sus 2 strings (`errorBoundaryTexto`, `volverAlInicio`) PERMANECEN en `src/content/errors.ts` como fixture. Se siembran igualmente en `errorPages` (ya hecho en 06) para coherencia del admin. No lo migres. Documentá esta excepción en CLAUDE.md §Decisiones (mismo texto renderizado, no es regresión).

Estado error de DB: en las rutas RSC, ante fallo de conexión Postgres, capturá y renderizá el fallback vacío de Fase 1 (nunca stack trace); `error.tsx` cubre el resto.

INSTRUCCIONES
1. graphify: firmas actuales de generateMetadata, sitemap, OG, y shape de legal/errors. 2. Migrá legales, not-found, sitemap, OG, y todas las generateMetadata con interpolación de tokens. 3. Verificá el mapeo cuerpo:string[] → array {parrafo}. 4. Dejá error.tsx intacto (fixture) y documentá. 5. `npm run dev`: revisá /privacidad, /terminos, una 404, view-source de metas, /sitemap.xml, OG. 6. Screenshots de legales vs `shots/`. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No migres error.tsx ni borres `src/content/errors.ts`. No cambies el markup legal ni las metas (mismo texto).
- No consultes en hojas. No `fetch('/api')`. Sin `NEXT_PUBLIC_` en secretos (NEXT_PUBLIC_SERVER_URL sí es público, no secreto). Sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para legales/not-found; `e2e/seo.spec.ts` (o equivalente) verde: metas de home/catálogo/detalle/gracias idénticas; sitemap con los slugs published; OG generado.
- smoke verde; screenshots legales sin diff vs `shots/`. grep: cero `fetch('/api')`; `error.tsx` sigue con fixture. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- metaDetalle con "{modelo}" literal → falta replace de tokens → interpolá en generateMetadata.
- cuerpo legal vacío → mapeo string[]→{parrafo} mal → revisá seed y render.
- sitemap incluye drafts → falta filtro `_status` → agregalo.
- error.tsx roto por intentar getPayload → revertí a fixture (es la decisión).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + seo spec + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md` (§Decisiones: excepción error.tsx); commit: `Step 032: 032-migracion-grupoE-legales-notfound-seo`. Reporte honesto.
