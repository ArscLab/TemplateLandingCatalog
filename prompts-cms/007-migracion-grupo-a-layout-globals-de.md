Prompt 07/18 — Migración grupo A: layout + globals de home (nav/announcement/site, Hero, TrustBar, QuickSearch)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
La base ya sirve todo el contenido. Empezás la migración de menor riesgo: el `(frontend)/layout.tsx` y la parte alta de home. Los bloques MANTIENEN su shape de props idéntico; solo dejan de importar VALORES de `src/content` (pueden seguir importando TIPOS desde `payload-types`). La consulta se hace SOLO en el componente servidor de ruta (layout RSC / home page.tsx).
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4 y `migration-map.json`) referencia. `graphify query "layout Hero TrustBar QuickSearch imports"` y `graphify explain` para ver props y consumidores antes de tocar. Skill: `arquitectura-headless` (y `design-engineer-motion`/`guardian-espacial-tipografico` solo si rozás UI — no deberías).

MANDATO DE ARQUITECTURA (verificado): datos SOLO con `const payload = await getPayload({ config })` + `findGlobal`/`find` en `layout.tsx`/`page.tsx` RSC — JAMÁS `fetch('/api')` ni rutas propias; mutación solo Server Actions; `'use client'` solo en hojas; secretos sin `NEXT_PUBLIC_`; Tailwind sin arbitrarios/hex; sin CSS custom; aislamiento de grupos. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; cero cambios visuales/texto. `shots/` y la suite Fase 1 son el detector.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada (`npm run seed`).

OBJETIVO
Migrar a Payload: `(frontend)/layout.tsx` (nav, announcement, site), `blocks/Hero.tsx` (hero + vehiculoDestacado), `blocks/TrustBar.tsx` (trustBar), `ui/QuickSearch.tsx` (rangos, marcas, labels). La consulta vive en layout RSC y home `page.tsx`; los bloques reciben props.

CONSULTAS LITERALES (reemplazan imports de valores)
En `(frontend)/layout.tsx` (RSC):
  const payload = await getPayload({ config })
  const [nav, announcement, site] = await Promise.all([
    payload.findGlobal({ slug: 'nav' }),
    payload.findGlobal({ slug: 'announcement' }),
    payload.findGlobal({ slug: 'site' }),
  ])
  // pasar nav/announcement/site a NavShell/FooterShell/barra con el MISMO shape que hoy importan de content.
En home `src/app/(frontend)/page.tsx` (RSC):
  const hero = await payload.findGlobal({ slug: 'hero' })
  const vehiculoDestacado = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: (typeof hero.vehiculoDestacado==='object'? hero.vehiculoDestacado.slug : undefined) } }, limit:1 })
    // hero.vehiculoDestacado ya viene poblado por la relación; usá ese objeto directamente si depth lo trae.
  const trustBar = await payload.findGlobal({ slug: 'trustBar' })
  const [anioRangos, precioRangos, marcas] = await Promise.all([
    payload.find({ collection:'searchRangosAnio', sort:'order', limit:100 }),
    payload.find({ collection:'searchRangosPrecio', sort:'order', limit:100 }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
  ])
  // Adaptá los objetos al shape EXACTO que Hero/QuickSearch/TrustBar esperan hoy (mismos nombres de props).

Regla: si el shape de Payload difiere del que el bloque espera (p.ej. `docs` vs array, o relación poblada vs slug), hacé el mapeo en la page.tsx, NO cambies el bloque más allá de su import de tipos.

INSTRUCCIONES
1. graphify: anotá el shape de props exacto de Hero/TrustBar/QuickSearch y qué exporta hoy layout. 2. Migrá `layout.tsx` a findGlobal (nav/announcement/site). 3. En home page.tsx traé hero/vehiculoDestacado/trustBar/rangos/marcas y pasalos como props con shape idéntico. 4. Quitá de Hero/TrustBar/QuickSearch los imports de VALORES de `src/content` (dejá imports de tipos si hace falta, o tipá con payload-types). 5. `npm run dev` y revisá home + header/footer. 6. Sacá screenshots de home (mismos viewports que `shots/`) y comparalos: sin diff visual ni de texto. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No toques ningún otro bloque/ruta (van en 08–11). No cambies estilos, textos, orden ni shapes de props.
- No consultes Payload en componentes hoja (solo layout/page RSC). No uses `fetch('/api')`.
- No `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN (mecánico)
- `npm run check:content` VERDE contra el render de Payload para header/hero/trustBar/quicksearch.
- Suite Fase 1 de esas áreas verde: `npm run test:e2e:smoke`, y los specs de hero/shell si existen.
- Screenshots de home sin diferencia contra `shots/`.
- grep: cero `fetch('/api')` nuevo; los bloques ya no importan valores de `src/content`.
- typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- home vacía / relación null → hero.vehiculoDestacado no poblado → subí `depth` en findGlobal o resolvé por slug.
- diff visual → shape de props alterado → volvé al shape original mapeando en page.tsx.
- ECONNREFUSED → postgres abajo → `docker compose up postgres -d` (necesitás base sembrada).
- `use client` error al llamar getPayload → estás consultando en una hoja → subí la consulta a page/layout.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + smoke + specs del área verdes; screenshots comparados vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 028: 028-migracion-grupoA-layout-hero-trustbar-quicksearch`. Reporte honesto.
