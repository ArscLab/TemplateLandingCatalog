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
`UiLabels` (etiquetas de filtros/orden/enums + grupos: filtroLabels/estadoLabels/transmisionLabels + ordenOpciones array),
`ErrorPages` (4 campos: títulos/textos de páginas 404/error boundary). Registrados en `payload.config.ts` orden final:
`globals: [Site, Nav, Announcement, Hero, Legal, TrustBar, SectionHeadings, FormCopy, UiLabels, ErrorPages]`.
**Access:** read=public (todos), update=authenticated. **Admin group:** 'Textos del sitio'. 
**Estructura:** `ordenOpciones.value` readOnly (mapea a filterVehiculos); FormCopy.graciasTexto textarea; 
UiLabels groups: filtroLabels{marca,estado,transmision}, estadoLabels{disponible,reservado,vendido}, 
transmisionLabels{automatica,manual}. Panel completo: 11 colecciones + 10 globals. **Verificado:** `generate:types` OK
(payload-types.ts con 10 globals + 11 colecciones), typecheck 0, lint 0, smoke 60/60 passed (frontend sin tocar).
**Graphify:** 838 nodos · 982 aristas · 95 comunidades.

**Paso 025 completo — Globals de contenido (grupo 1): Site, Nav, Announcement, Hero, Legal, TrustBar.**
6 globals nuevos creados en `src/collections/globals/`: `Site` (config sitio + metas SEO), `Nav` (menú + legales), 
`Announcement` (barra activo/texto), `Hero` (badge, headlines, CTAs, vehiculoDestacado relationship, quickSearch group), 
`Legal` (privacidad + terminos groups con cuerpo array), `TrustBar` (items array con valor/sufijo/etiqueta). Registrados 
en `payload.config.ts` línea `globals: [Site, Nav, Announcement, Hero, Legal, TrustBar]`. **Access:** read=public (todos), 
update=authenticated. **Admin group:** 'Textos del sitio'. **Validaciones:** `whatsappNumero` /^\d{8,15}$/, `email` regex. 
**Estructura:** Site.seo group con 10 campos (metas home/catálogo/detalle/gracias/privacidad/terminos); Hero.quickSearch 
group con 7 campos (labels + placeholders); Legal con 2 groups (privacidad/terminos) cada uno con titulo/actualizado/cuerpo 
array. `vehiculoDestacado` required, se completará al sembrar. **Verificado:** `generate:types` OK, typecheck 0, lint 0, 
smoke 60/60 passed. Sin migración de frontend. **Graphify:** 822 nodos · 974 aristas · 99 comunidades.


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
