# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- **Fase 2 — CMS (en curso):** integración de Payload CMS + PostgreSQL sobre el frontend YA APROBADO. El shape de datos de `src/content/` es el contrato: las colecciones lo replican 1:1 y los seeds provienen de sus valores. Prohibido rediseñar la UI aprobada.
- ~~Fase 1 — Frontend (terminada y aprobada)~~: solo `(frontend)`, componentes, bloques y
  `src/content/` tipado. NO instalar Payload, NO crear `(payload)` ni `src/collections/`
  ni tocar bases de datos: eso ocurre en la Fase 2, tras la revisión humana.

## 3. Estado del proyecto / sistemas implementados

**Paso 032 completo — Migración grupo E: legales + not-found + sitemap + OG raíz + metadata.**
Quinto grupo migrado. `/privacidad` y `/terminos` resuelven `findGlobal('legal')`; `legal.privacidad.cuerpo`/
`legal.terminos.cuerpo` son ahora `{parrafo}[]` (antes `string[]`) — el `.map` renderiza `item.parrafo` con
`key={item.id ?? i}`. `not-found.tsx` (RSC — Next lo trata como server pese a no llevar `'use client'`) resuelve
`findGlobal('errorPages')`. `sitemap.ts` resuelve `find('vehiculos',{where:{_status:published},sort:'order',
limit:1000})`; sigue usando `siteUrl` (`lib/seo.ts`, lee `NEXT_PUBLIC_SITE_URL` — pública, no secreto) como base,
no el `NEXT_PUBLIC_SERVER_URL` que sugería el prompt (esa var no existe en este proyecto). `opengraph-image.tsx`
(raíz) resuelve `findGlobal('site')` y usa `site.nombre`/`site.seo.ogClaim`/`site.direccion` en el render; el
export `alt` NO puede ser async (Next lo lee estáticamente) así que queda como literal documentado (excepción,
ver abajo). `generateMetadata` de home/catálogo/gracias/privacidad/términos pasó de `export const metadata`
(objeto estático) a función async con `findGlobal('site')` + `site.seo.meta*`.
**Trampa detectada en detalle (`[slug]/page.tsx`):** el prompt sugería `.replace('{km}', formatKm(v.kilometraje))`
para `metaDetalleDescripcion`, pero el patrón sembrado ya trae `" km"` pegado al token (`"{km} km, {transmision}"`,
idéntico a la plantilla de Fase 1) — usar `formatKm` (que también agrega `" km"`) duplicaba el sufijo
(`"42,000 km km"`). Se usa `new Intl.NumberFormat("es-MX").format(kilometraje)` (sin unidad) para el reemplazo,
igual que hacía la función de Fase 1; verificado contra `e2e/seo.spec.ts` ("Corolla XEI 2021, 42,000 km,
Automática...").
**Decisión de alcance (`[slug]/page.tsx`):** el prompt 11 sólo enumera `generateMetadata` del detalle (migrado a
Payload: `find('vehiculos',{slug,_status:published})` + `findGlobal('site')`/`findGlobal('uiLabels')` para
`transmisionLabels`). `generateStaticParams` y el `<script type="application/ld+json">` (JSON-LD Vehicle) NO están
en el OBJETIVO/CONSULTAS LITERALES de este prompt y siguen leyendo `getVehiculoBySlug`/`getAllSlugs` de
`lib/vehiculos.ts` contra `content/vehiculos` (fixture) — igual que `vehiculos/[slug]/opengraph-image.tsx`
(NO migrado: el prompt da una única consulta genérica de `opengraph-image.tsx`, que se interpretó como la raíz).
`getAllVehiculos` (lib/vehiculos.ts) se eliminó por quedar sin caller (era sólo de `sitemap.ts`), mismo criterio
que `getRelacionados` en el grupo D.
**Excepción `error.tsx` (§4.6 CDD, permanente):** es `'use client'` (boundary de error, exigido por Next) y no
puede llamar `getPayload`. Sus 2 strings (`errorBoundaryTexto`, `volverAlInicio`) siguen en `src/content/errors.ts`
como fixture; se siembran igual en `errorPages` para que el admin los muestre (coherencia), con

**Paso 034 completo — Revalidación (ISR + on-demand) y draft/published.** `export const revalidate = 300` en
las 11 rutas reales de `(frontend)` (layout, home, `/vehiculos`, `/vehiculos/[slug]`, `/gracias`, `/privacidad`,
`/terminos`, `not-found`, `sitemap.ts`, `opengraph-image.tsx` raíz y de `[slug]`); excluidos `error.tsx` (client
boundary, no soporta config de segmento) y `_dev/*` (dev-only, `notFound()` en producción, no consulta Payload).
Helper reutilizable `src/lib/revalidation.ts` (`revalidateOnPublish`/`revalidateOnDelete` para colecciones,
`revalidateGlobalOnChange` para globals) con guardia `_status !== 'published' → no revalida` (colecciones sin
`versions.drafts`, p.ej. `marcas`, no tienen `_status` y se tratan como siempre publicadas). Hooks según el mapa
de CDD §4: `vehiculos`+`marcas` → `/`+`/vehiculos`+`/vehiculos/[slug]` (`'page'`); `hero`/`trustBar`/
`sectionHeadings`/`announcement`/`nav`/`site` → `/` (`'layout'`, cascada a todo el árbol); `formCopy` → `/`
(`'layout'`) + `/gracias`; `legal` → `/privacidad`+`/terminos`. `uiLabels`/`errorPages` quedan sin hook explícito
(no están en el mapa literal del prompt; su freshness depende del piso ISR de 300s).
**Trampa de infraestructura (documentada en `revalidation.ts`):** `revalidatePath` sólo corre dentro del ciclo de
vida de una request de Next. `npm run seed` (tsx standalone) y `e2e/cms.spec.ts` (Playwright llama a la Local API
desde su propio proceso Node, igual que `forms.spec.ts`) disparan estos hooks igual y rompían el proceso — el
`import("next/cache")` dinámico puede no resolver fuera del loader de Next, y si resuelve, `revalidatePath` tira
`Invariant: static generation store missing`. Ambos casos se envuelven en `try/catch` con `console.warn` (verificado:
`npm run seed` corre limpio, exit 0). Verificado también el camino real: mutaciones vía REST del admin (que sí
corren dentro del server de Next) ejecutan el hook sin caer al catch (ver runbook abajo).
**Trampa de Payload (draft/published, detectada en `e2e/cms.spec.ts`):** `payload.update({..., draft: false, data: {}})`
NO publica un draft — sin `_status` explícito en `data`, Payload conserva el `_status` previo (`isSavingDraft` sólo
fuerza `data._status = 'draft'`, nunca `'published'`). Hay que pedir `data: { _status: 'published' }` explícitamente
junto con `draft: false`. Verificado con un script aislado contra la Local API antes de fijar el patrón en el test.
E2E nuevo `e2e/cms.spec.ts` (Local API, sin login de admin — llega en Prompt 15, mismo patrón que `forms.spec.ts`):
vehículo draft ausente de `/vehiculos` → publicado presente; editar `hero.headline` y publicar refleja `/` → revertido
queda igual. Verificación manual adicional vía REST (`POST /api/globals/hero`, `POST/PATCH /api/vehiculos`) contra
`npm run dev` con login real de admin, confirmando el camino de producción (no sólo Local API de test).

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env`
- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1784923695705.html`
- `.lighthouseci/lhr-1784923695705.json`
- `.lighthouseci/lhr-1784923706443.html`
- `.lighthouseci/lhr-1784923706443.json`
- `.lighthouseci/lhr-1784923716832.html`
- `.lighthouseci/lhr-1784923716832.json`
- `.lighthouseci/lhr-1784923727220.html`
- `.lighthouseci/lhr-1784923727220.json`
- `.lighthouseci/lhr-1784923737532.html`
- `.lighthouseci/lhr-1784923737532.json`
- `.lighthouseci/lhr-1784923748021.html`
- `.lighthouseci/lhr-1784923748021.json`
- `.lighthouseci/lhr-1784923758435.html`
- `.lighthouseci/lhr-1784923758435.json`
- `.lighthouseci/lhr-1784923769522.html`
- `.lighthouseci/lhr-1784923769522.json`
- `.lighthouseci/lhr-1784923781075.html`
- `.lighthouseci/lhr-1784923781075.json`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_37.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_48.report.json`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.html`
- `.lighthouseci/localhost--2026_07_24_03_51_59.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_15.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_26.report.json`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.html`
- `.lighthouseci/localhost--2026_07_24_14_21_37.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_03.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_16.report.json`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.html`
- `.lighthouseci/localhost--2026_07_24_15_23_27.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_06.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_06.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_17.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_17.report.json`
- `.lighthouseci/localhost--2026_07_24_20_06_28.report.html`
- `.lighthouseci/localhost--2026_07_24_20_06_28.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_07.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_07.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_18.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_18.report.json`
- `.lighthouseci/localhost--2026_07_24_20_08_28.report.html`
- `.lighthouseci/localhost--2026_07_24_20_08_28.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_09.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_19.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_03_52_30.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_47.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_21_58.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_14_22_08.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_37.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_48.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_15_23_58.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_38.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_48.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_06_59.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_39.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_49.report.json`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.html`
- `.lighthouseci/localhost-vehiculos-2026_07_24_20_08_59.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_40.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_52_51.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_03_53_01.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_14_22_41.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_09.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_19.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_15_24_30.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_11.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_24.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_07_36.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_10.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_21.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_07_24_20_09_32.report.json`
- `.lighthouseci/manifest.json`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CDD.md`
- `CLAUDE.md`
- `LDD.md`
- `README.md`
- `REVISION.md`
- `code-digest.md`
- `data/leads.jsonl`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `docker-compose.yml`
- `e2e/a11y.spec.ts`
- `e2e/catalog.spec.ts`
- `e2e/cms.spec.ts`
- `e2e/content-sections.spec.ts`
- `e2e/detalle.spec.ts`
- `e2e/featured.spec.ts`
- `e2e/forms.spec.ts`
- `e2e/helpers.ts`
- `e2e/hero.spec.ts`
- `e2e/home.spec.ts`
- `e2e/motion.spec.ts`
- `e2e/qa-gate.spec.ts`
- `e2e/seo.spec.ts`
- `e2e/shell.spec.ts`
- `e2e/smoke.spec.ts`
- `eslint.config.mjs`
- `historial_prompts.md`
- `idea.md`
- `lighthouserc.cjs`
- `next-env.d.ts`
- `next.config.ts`
- `package-lock.json`
- `package.json`
- `playwright.config.ts`
- `postcss.config.mjs`
- `prompts/001-setup-versiones-fijadas-git-y-claude.md`
- `prompts/002-fundacion-visual-tokens-dual-tailwin.md`
- `prompts/003-contenido-estatico-globals-y-colecci.md`
- `prompts/004-contenido-de-vehiculos-helpers-de-da.md`
- `prompts/005-assets-por-codigo-logo-atmosfera-ren.md`
- `prompts/006-libreria-ui-base-canonicos-pricetag.md`
- `prompts/007-arnes-de-verificacion-playwright-che.md`
- `prompts/008-shell-navshell-mobilemenu-footershel.md`
- `prompts/009-todas-las-secciones-de-home-version.md`
- `prompts/010-rutas-de-catalogo-y-detalle-version.md`
- `prompts/011-qa-gate-del-esqueleto-navegable.md`
- `… (inventario truncado)`

## Graphify

(sincronizado por el orquestador — no editar a mano)

- Último `graphify . --update --code-only` (paso 034): 863 nodos, 972 aristas, 115 comunidades — 23 archivos de
  código re-extraídos (hooks de revalidación en colecciones/globals, `src/lib/revalidation.ts`, rutas de
  `(frontend)` con `revalidate = 300`, `e2e/cms.spec.ts`), 133 en caché.
