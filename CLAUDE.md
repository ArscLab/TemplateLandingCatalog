# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- ~~**Fase 2 — CMS (COMPLETA)**~~: Payload CMS + PostgreSQL integrados sobre el frontend aprobado. Las colecciones replican 1:1 el shape de `src/content/`, los seeds provienen de sus valores, el frontend lee por API local `getPayload` y los leads persisten en la base. **Producto terminado y empaquetado en Docker.**
- ~~Fase 1 — Frontend (terminada y aprobada)~~: `(frontend)`, componentes, bloques y `src/content/` tipado.

## 3. Estado del proyecto / sistemas implementados

**Paso 039 completo — Cierre del producto: README final + verificación de empaquetado. FASE 2 TERMINADA.**
Cero features, cero cambios de UI/datos: solo documentación y verificación final. `README.md` reescrito para el producto de las dos fases: qué es (Vértice Automotores — catálogo con CMS), instalación desde clon limpio (Docker 3 pasos: `up -d postgres` → `build` → `up -d`; runtime migra+siembra sin pasos manuales, más el atajo de reprovisión `down -v && up -d`), guía del panel `/admin` en español (textos/globals, catálogo draft→Publicar, Home, leads+Exportar CSV, roles admin/editor, cambiar clave tras 1er login), estructura, tabla de scripts, tabla de envs + nota de seguridad (0 secretos `NEXT_PUBLIC_`), verificación (suites/Lighthouse/cross-engine), y notas honestas (ISR on-demand, **Media preventivo no conectado al render**, sugerencias fuera de alcance —LazyMotion, fotos reales— documentadas y NO implementadas).
**Verificación final de empaquetado (este paso):** `docker compose down -v && docker compose up -d` desde limpio → postgres+app **healthy** sin pasos manuales; log entrypoint `Migrated: 20260801_150524_initial (284ms)` → `base vacía → sembrando` → `Ready`; `/`·`/admin`·`/vehiculos`·`/vehiculos/[slug]` → **200**; counts **12/8/4/3/3/5** (vehiculos/marcas/features/steps/testimonials/faq) + 1 user (admin) + `payload_migrations`=**1** + `leads`=0 (base fresca). **lint 0 · typecheck 0 · smoke 62/62 verde** contra el Docker.
**Pendientes declarados (fuera de alcance, documentados en README):** (1) Media conectada a fotos reales de vehículos (hoy render procedural `VehicleRender`); (2) `LazyMotion` de Framer Motion para reducir el bundle. Ninguno afecta el DoD.

---

**Paso 038 completo — QA integral cross-engine contra el Docker de PRODUCCIÓN (DoD §10, punto por punto).**
Verificación integral (sin features, sin UI nueva) de las suites F1+F2 en los 3 motores contra el `next start` DEL CONTENEDOR (`playwright.config.ts` `reuseExistingServer` → baseURL `localhost:3000` = Docker; NO `next dev`), + Lighthouse + regresión visual. **DoD §10 — 10/10 con evidencia:**

| # | Ítem DoD | Evidencia |
|---|----------|-----------|
| 1 | docker up desde limpio migra+siembra+sirve | `down -v && up -d` desde estado limpio → postgres+app **healthy**; log entrypoint `Migrated: 20260801_150524_initial (174ms)` → `base vacía → sembrando`; `payload_migrations` = **1 fila** (`…_initial`, sin el `dev` que dejaba un push local); `/`·`/admin`·`/vehiculos/[slug]` → **200**; counts **12/8/4/3/3/5/4/3** + 1 admin (12 published) |
| 2 | check:content verde | `check:content OK` (11 PENDING justificados: TXT compuestos/legales-fuera-de-sitio); FRM-01/02 salidos de PENDING (viven en `src/content/leads.ts`) |
| 3 | admin roles admin/editor + export CSV | `scripts/verify-roles-csv.ts` **🟢 TODAS OK** (editor NO borra/crea-usuario/edita-perfil-ajeno; SÍ edita vehiculo/lead/su-perfil + lee para export; CSV escaping); `leads-admin.spec` CSV descarga con filas **verde en los 3 motores** |
| 4 | leads persisten (honeypot/zod/redirect) + `data/leads.jsonl` retirado | `forms.spec` (contacto/tasación válidos escriben lead + honeypot silencioso + zod inline + redirect `/gracias`) **verde 3 motores**; `data/leads.jsonl` **no existe**; `leads`=2 tras la corrida (persisten) |
| 5 | draft→published reflejado (solo published visible) | `cms.spec` login→editar hero→publicar→reflejar en `/`→revertir + 2 @smoke draft/published **verde**; `hero.headline` vuelto al original tras revertir |
| 6 | validadores del orquestador | `check:tokens OK` (0 `NEXT_PUBLIC_` secretos, 0 `fetch('/api')`, 0 `dangerouslySetInnerHTML` sin sanitizar, 0 fonts CDN); getPayload Local API en 10 páginas RSC; mutación solo `src/lib/actions/leads.ts` (`use server`); lint 0 · typecheck 0 |
| 7 | suites F1+F2 verdes en Chromium+Firefox+WebKit | `PW_ENGINE=all` (`workers:1`, `retries:1`) contra Docker: **291 passed · 0 failed · 22 skipped** (chromium 105 / firefox 94 / webkit 94; skips = capturas gateadas a Chromium + variantes reduced-motion). 2 flaky de contención (chromium menú-mobile, webkit motion `goto`) **pasan al reintento** (documentado en config) |
| 8 | Lighthouse budgets, `/admin` EXCLUIDO | 3× cada ruta pública (mín): `/` Perf **93** A11y **100** CLS **0**; `/vehiculos` Perf **94** A11y **98** CLS **0**; `/vehiculos/[slug]` Perf **94** A11y **100** CLS **0** (BestPr/SEO 100, TBT ≤43ms). Perf≥90 · A11y≥98 · CLS 0 ✓. LCP 2.9–3.1s = **warning** (techo Lantern documentado, no error). `/admin` no está en `url[]` |
| 9 | cero secretos `NEXT_PUBLIC_`; `.env.example` sin valores reales | `.env.example` = placeholders (`change-me-32-chars…`, `ChangeMe123!`); solo `NEXT_PUBLIC_*` = URLs públicas |
| 10 | screenshots vs `shots/` sin regresión | `scripts/compare-shots.mjs` baseline↔re-captura (147 comunes): **✓ sin regresión** (máx 0.0068% < umbral 0.5%) |

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.dockerignore`
- `.env`
- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1785621555973.html`
- `.lighthouseci/lhr-1785621555973.json`
- `.lighthouseci/lhr-1785621567295.html`
- `.lighthouseci/lhr-1785621567295.json`
- `.lighthouseci/lhr-1785621578067.html`
- `.lighthouseci/lhr-1785621578067.json`
- `.lighthouseci/lhr-1785621588965.html`
- `.lighthouseci/lhr-1785621588965.json`
- `.lighthouseci/lhr-1785621599617.html`
- `.lighthouseci/lhr-1785621599617.json`
- `.lighthouseci/lhr-1785621610441.html`
- `.lighthouseci/lhr-1785621610441.json`
- `.lighthouseci/lhr-1785621621033.html`
- `.lighthouseci/lhr-1785621621033.json`
- `.lighthouseci/lhr-1785621631568.html`
- `.lighthouseci/lhr-1785621631568.json`
- `.lighthouseci/lhr-1785621642067.html`
- `.lighthouseci/lhr-1785621642067.json`
- `.lighthouseci/localhost--2026_08_01_21_59_07.report.html`
- `.lighthouseci/localhost--2026_08_01_21_59_07.report.json`
- `.lighthouseci/localhost--2026_08_01_21_59_18.report.html`
- `.lighthouseci/localhost--2026_08_01_21_59_18.report.json`
- `.lighthouseci/localhost--2026_08_01_21_59_29.report.html`
- `.lighthouseci/localhost--2026_08_01_21_59_29.report.json`
- `.lighthouseci/localhost-vehiculos-2026_08_01_21_59_40.report.html`
- `.lighthouseci/localhost-vehiculos-2026_08_01_21_59_40.report.json`
- `.lighthouseci/localhost-vehiculos-2026_08_01_21_59_51.report.html`
- `.lighthouseci/localhost-vehiculos-2026_08_01_21_59_51.report.json`
- `.lighthouseci/localhost-vehiculos-2026_08_01_22_00_02.report.html`
- `.lighthouseci/localhost-vehiculos-2026_08_01_22_00_02.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_12.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_12.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_23.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_23.report.json`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_33.report.html`
- `.lighthouseci/localhost-vehiculos_toyota_corolla_2021-2026_08_01_22_00_33.report.json`
- `.lighthouseci/manifest.json`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CDD.md`
- `CLAUDE.md`
- `Dockerfile`
- `LDD.md`
- `README.md`
- `REVISION.md`
- `code-digest.md`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
- `docker-compose.yml`
- `docker-entrypoint.sh`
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
- `e2e/leads-admin.spec.ts`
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
- `prompts/012-hero-quicksearch-skin-final-sec-01.md`
- `prompts/013-catalogo-destacado-vehiclecard-barra.md`
- `prompts/014-como-funciona-diferenciales-testimon.md`
- `prompts/015-formularios-end-to-end-pagina-de-gra.md`
- `prompts/016-catalogo-vehiculos-filtersidebar-por.md`
- `prompts/017-detalle-del-vehiculo-gallery-speclis.md`
- `prompts/018-seo-og-por-codigo-json-ld-sitemap-ro.md`
- `prompts/019-qa-gate-del-producto-animaciones-acc.md`
- `prompts/020-qa-integral-contra-el-ldd-cross-engi.md`
- `prompts/021-build-de-produccion-cierre-de-fase-1.md`
- `prompts-cms/001-instalacion-e-integracion-base-de-pa.md`
- `prompts-cms/002-colecciones-de-catalogo-vehiculos-ma.md`
- `prompts-cms/003-colecciones-de-home-leads.md`
- `prompts-cms/004-globals-de-contenido-grupo-1-site-na.md`
- `prompts-cms/005-globals-de-copy-grupo-2-sectionheadi.md`
- `prompts-cms/006-seeds-1-1-idempotentes-desde-src-con.md`
- `prompts-cms/007-migracion-grupo-a-layout-globals-de.md`
- `prompts-cms/008-migracion-grupo-b-listados-de-home-f.md`
- `prompts-cms/009-migracion-grupo-c-contactcta-contact.md`
- `prompts-cms/010-migracion-grupo-d-catalogo-vehiculos.md`
- `prompts-cms/011-migracion-grupo-e-legales-not-found.md`
- `prompts-cms/012-server-actions-de-leads-payload-crea.md`
- `prompts-cms/013-revalidacion-isr-on-demand-y-draft-p.md`
- `prompts-cms/014-admin-ux-roles-access-agrupacion-vis.md`
- `prompts-cms/015-qa-gate-del-cms-e2e-cms-leads-admin.md`
- `prompts-cms/016-docker-y-empaquetado-dockerfile-mult.md`
- `prompts-cms/017-qa-integral-cross-engine-contra-dock.md`
- `prompts-cms/018-cierre-del-producto-readme-final-ins.md`
- `prompts-cms-raw.md`
- `prompts-raw.md`
- `public/fonts/OFL.txt`
- `public/fonts/space-grotesk-latin-ext-wght-normal.woff2`
- `public/fonts/space-grotesk-latin-wght-normal.woff2`
- `run-local.sh`
- `scripts/check-content.ts`
- `scripts/check-tokens.sh`
- `scripts/compare-shots.mjs`
- `scripts/verify-roles-csv.ts`
- `src/app/(frontend)/error.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/opengraph-image.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/sitemap.ts`
- `src/app/(frontend)/tokens.css`
- `src/app/(payload)/layout.tsx`
- `src/app/robots.ts`
- `src/collections/Faq.ts`
- `src/collections/Features.ts`
- `src/collections/Leads.ts`
- `src/collections/Marcas.ts`
- `src/collections/Media.ts`
- `src/collections/SearchRangosAnio.ts`
- `src/collections/SearchRangosPrecio.ts`
- `src/collections/Steps.ts`
- `src/collections/Testimonials.ts`
- `src/collections/Users.ts`
- `src/collections/Vehiculos.ts`
- `src/collections/access.ts`
- `src/collections/globals/Announcement.ts`
- `src/collections/globals/ErrorPages.ts`
- `src/collections/globals/FormCopy.ts`
- `src/collections/globals/Hero.ts`
- `src/collections/globals/Legal.ts`
- `src/collections/globals/Nav.ts`
- `src/collections/globals/SectionHeadings.ts`
- `… (inventario truncado)`

## Graphify

(sincronizado por el orquestador — no editar a mano)

- Último `graphify . --update --code-only` (paso 039): 893 nodos, 1071 aristas, 110 comunidades — 0 archivos de
  código re-extraídos (paso de cierre: solo docs `README.md`/`CLAUDE.md`, sin cambios de código), 165 en caché.
- `graphify . --update --code-only` (paso 038): 893 nodos, 1071 aristas, 110 comunidades — 11 archivos de
  código re-extraídos (arnés E2E del QA integral: `e2e/helpers.ts` +`capturaEstable`/`ocultarHeaderSticky`,
  y las 10 specs de captura con reduced-motion pre-`goto`: home/hero/featured/content-sections/detalle/catalog/
  forms/shell/qa-gate/seo), 154 en caché.
- `graphify . --update --code-only` (paso 037): 885 nodos, 1001 aristas, 112 comunidades — 6 archivos de
  código re-extraídos (`next.config.ts` +`output:'standalone'`, `src/payload.config.ts` +push condicional,
  `src/seed/index.ts`, `src/migrations/index.ts`, y la migración inicial), 158 en caché. (La migración
  `20260801_150524_initial.json` produjo 0 nodos — SQL crudo embebido, sin símbolos; se reintenta en el próximo scan.)
- `graphify . --update --code-only` (paso 036): 878 nodos, 1004 aristas, 111 comunidades — 3 archivos de
  código re-extraídos (`e2e/helpers.ts` +`loginAdmin` con confirmación de sesión, `e2e/cms.spec.ts`,
  `package.json` +`test:e2e:cms --workers=1`), 157 en caché.
- `graphify . --update --code-only` (paso 035): 874 nodos, 997 aristas, 112 comunidades — 7 archivos de
  código re-extraídos (`src/collections/access.ts` +`selfOrAdmin`, `Users.ts`, `Leads.ts` +endpoint/CSV,
  `src/lib/leadsCsv.ts`, `src/components/admin/ExportLeadsButton.tsx`, `scripts/verify-roles-csv.ts`,
  `importMap.js`), 152 en caché.
