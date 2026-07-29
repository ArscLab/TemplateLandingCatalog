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

**Paso 028 completo — Migración grupo A: layout + globals de home (nav/announcement/site, Hero, TrustBar, QuickSearch).**
Primer grupo de bloques migrado de `src/content` a Payload vía Local API. `(frontend)/layout.tsx` es ahora
`async` y resuelve `findGlobal('nav')` + `findGlobal('site')`, pasándolos como props a `NavShell`/`FooterShell`
(que dejaron de importar `nav`/`site` de `src/content` y ahora los reciben tipados con `payload-types`). Home
`page.tsx` es `async` y resuelve `findGlobal('hero')`, `findGlobal('announcement')`, `findGlobal('trustBar')` y
`find` de `searchRangosAnio`/`searchRangosPrecio`/`marcas` (todos `sort:'order'`), pasando todo como props a
`Hero`/`TrustBar`. `Hero.tsx` y `TrustBar.tsx` dejaron de importar valores de `content/hero`, `content/announcement`
y `content/stats`; `QuickSearch.tsx` (hoja `'use client'`) recibe `labels`/`anioRangos`/`precioRangos`/`marcas` como
props en vez de importarlos — cero `getPayload` en componentes hoja. `hero.vehiculoDestacado` llega poblado como
objeto `Vehiculo` completo por la relación (depth por defecto de Payload, sin `findByID` adicional necesario en la
práctica, aunque el código mantiene el fallback `typeof === 'object'` por robustez). El select de Marca en
QuickSearch usa `m.codigo` (no `m.id` numérico de Payload) como `value` — es la clave de negocio 1:1 con el antiguo
`content/marcas` `id` (p.ej. `"toyota"`), así que sigue matcheando `filterVehiculos` de `/vehiculos` (aún no
migrado, prompts 08-11).
**Divergencia registrada vs. el esqueleto del CDD:** `announcement` se consulta en `page.tsx` (no en `layout.tsx`
como sugiere la fila del CDD/`migration-map.json`) porque Next.js `layout.tsx` envuelve `children` ya renderizado
y no puede inyectarle props — el único RSC con acceso real a `Hero` (su único consumidor) es la `page.tsx` de home.
`layout.tsx` solo resuelve `nav`/`site` (consumidos directamente por `NavShell`/`FooterShell`, que sí renderiza).
`export const metadata` de `layout.tsx` y `page.tsx` (title/description/OG) siguen importando de `content/site`
sin cambios — la migración de metadata/SEO es un ítem separado en `migration-map.json` (sitemap/opengraph-image/
`generateMetadata`), fuera del alcance de este paso.
**Verificado:** `npm run seed` idempotente sin cambios; home renderizada contra Postgres muestra headline/badge/
quicksearch/trustbar/nav/footer con los valores sembrados (verificado por `curl` + grep del HTML servido);
`npm run test:e2e:smoke` 60/60 verde; specs completos de `hero.spec.ts`/`shell.spec.ts`/`content-sections.spec.ts`
(incluye screenshots 3 breakpoints × 2 temas) 14/14 verde, capturas inspeccionadas visualmente sin diferencia
contra el diseño aprobado (`shots/*.png` no está trackeado en git — el detector de regresión es la suite Playwright,
no un diff de archivos). `typecheck` 0, `lint` 0, `check:content` 124/135 (sin cambios — el script sigue apuntando
a fixtures, no al render de Payload, per lo previsto), `check:tokens` OK (8/8 reglas). Cero `fetch('/api')` nuevo;
grep confirma que `Hero.tsx`/`TrustBar.tsx`/`QuickSearch.tsx`/`page.tsx` (home) ya no importan valores de
`src/content` (solo `layout.tsx`/`page.tsx` conservan el import de metadata, documentado arriba).
**Graphify:** 846 nodos · 981 aristas · 99 comunidades.

**Paso 027 completo — Seeds 1:1 idempotentes desde `src/content`.**
`src/seed/index.ts` (comando `npm run seed`, ejecutado con `tsx --env-file=.env`) compila los `export const`
de `src/content/*` (que se mantienen como fixtures) a Postgres vía Local API (`getPayload({config})`), sin
`fetch('/api')`. Orden: users → 9 globals independientes (site, nav, announcement, legal, trustBar,
sectionHeadings, formCopy, uiLabels, errorPages) → marcas(8) → vehiculos(12) → hero (resuelve
`vehiculoDestacado` por slug `toyota-corolla-2021` una vez existen los vehículos) → features(4), steps(3),
testimonials(3), faq(5), searchRangosAnio(4), searchRangosPrecio(3). 0 leads (nunca se siembran). Idempotente
por upsert (`payload.find` + `update`/`create`) sobre clave natural (`codigo`/`slug`/`value`/`numero`/`email`);
verificado con 3 ejecuciones consecutivas de `npm run seed` — mismos counts, sin duplicados. `--fresh` opcional
vacía las colecciones de contenido (nunca users/leads/media) antes de sembrar.
**Divergencias registradas (código real vs. esqueleto del CDD):**
- Los fixtures de `marcas.ts`, `vehiculos.ts`, `features.ts`, `testimonials.ts` y `faq.ts` usan `id` (no `codigo`)
  como campo de clave de negocio; el seed mapea `content.id → collection.codigo` 1:1 (ya documentado como
  `naturalKey` en `seeds-map.json`, sin ambigüedad).
- `metaDetalleTitulo`, `metaDetalleDescripcion` (`site.ts`) y `catalogoContador` (`vehiculos.ts`) son funciones
  patrón (interpolan `{modelo}`/`{anio}`/`{km}`/`{transmision}`/`{n}` en render), no strings. El seed las invoca
  con los tokens literales como argumento (con cast de tipo donde el parámetro es `number`) para derivar el
  patrón mecánicamente en vez de transcribirlo a mano — coincide con el `admin.description` de cada campo
  Payload ("Patrón con {modelo} {anio}", "Token {n} se interpola en el RSC").
- El esqueleto sugería `import 'dotenv/config'`, pero `dotenv` no es una dependencia instalada; se usó el flag
  nativo `tsx --env-file=.env` (Node ≥20.6) en el script `seed` de `package.json` en su lugar — cero
  dependencias nuevas, mismo resultado.
**Verificado:** counts exactos 12/8/4/3/3/5/4/3 (vehiculos/marcas/features/steps/testimonials/faq/
searchRangosAnio/searchRangosPrecio), 1 admin user, 0 leads; los 10 globals con 1 fila c/u y
`hero.vehiculoDestacado` resuelto a `toyota-corolla-2021`; spot-check por consulta SQL directa confirmó texto
byte a byte contra los fixtures (incluye guion largo "—" y párrafos legales completos). `generate:types` OK,
typecheck 0, lint 0, smoke 60/60 (frontend sigue leyendo `src/content`, sin migrar). **Alcance de
`check:content` en este paso:** el script sigue apuntando a `src/content/*` (no al render de Payload) porque
el frontend aún no migró — así lo previó el prompt 06 explícitamente; validación contra render servido por
Payload se cierra en los prompts 07–11. Resultado: 124/135 strings presentes, 11 pendientes justificados
(sin cambios respecto al paso anterior). **Graphify:** 843 nodos · 987 aristas · 96 comunidades.

**Paso 026 completo — Globals de copy (grupo 2): SectionHeadings, FormCopy, UiLabels, ErrorPages.**
4 globals nuevos creados en `src/collections/globals/`: `SectionHeadings` (14 campos: encabezados de secciones),
`FormCopy` (31 campos: labels/placeholders/errores/botones de ambos formularios + página gracias), 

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
