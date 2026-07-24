# CLAUDE.md — Blueprint 1: Sistema para Autolotes (Catálogo Visual)

Contexto persistente del proyecto para los agentes del pipeline.

## 1. Reglas de arquitectura

**Leé `ARQUITECTURA.md` en la raíz ANTES de escribir código.** Contiene el stack
obligatorio (Next.js App Router + Tailwind + shadcn/Radix + Framer Motion), la
estructura de carpetas exacta, las reglas de seguridad y las reglas de diseño de las
skills. El orquestador verifica varias de esas reglas mecánicamente tras cada paso.

## 2. Fase actual

- **Fase 1 — Frontend (en curso):** solo `(frontend)`, componentes, bloques y
  `src/content/` tipado. NO instalar Payload, NO crear `(payload)` ni `src/collections/`
  ni tocar bases de datos: eso ocurre en la Fase 2, tras la revisión humana.

## 3. Estado del proyecto / sistemas implementados

**Paso 021 completo — Build de producción + CIERRE de Fase 1. LISTO PARA EL GATE DE REVISIÓN HUMANA.** Lista blanca
respetada (README.md, REVISION.md, gating `_dev`, CLAUDE.md; sin features, sin Payload). **Build prod limpio**
(`next build`, Turbopack, TS 2.2s, 0 errores). **`_dev` inaccesible en prod:** nuevo `src/app/(frontend)/_dev/layout.tsx`
llama `notFound()` cuando `NODE_ENV==="production"` → `/_dev/ui` y `/_dev/assets` devuelven **404 en prod** (verificado por
curl; en `next dev` siguen visibles). **Sin rastros de Fase 2** (verificado): 0 imports de Payload, no existe
`(payload)`/`collections`, `DATABASE_URI`/`PAYLOAD_SECRET` comentadas en `.env.example`; los únicos matches de "payload"
son la var `EventPayload` de analytics y comentarios "en Fase 2". **Suite contra `next start` (build prod):**
`test:e2e:smoke` **60 passed**, `test:a11y` **27 passed**. **Docs para el gate:** `README.md` (instalación, scripts,
estructura, contrato CMS-Ready, arnés, Fase 2) y `REVISION.md` (DoD por ID, evidencia, Lighthouse, PENDIENTES, cómo
revisar, qué no se tocó). **Batería final verde:** lint 0 · typecheck 0 · check:tokens OK · check:content OK · a11y 27 ·
smoke 60 (+ cross-engine 3 motores del paso 020) · Lighthouse **Perf 95/96/96 · A11y 100/98/100 · BP 100 · SEO 100**
(budgets §10 ✓), CLS 0, TBT 8–34ms. **2 PENDIENTES DECLARADOS (cuantificados, no defectos abiertos):** **(P1)** LCP
lab-simulado 2.77–2.94s vs 2.5s — techo de la simulación Lantern (LCP real ~140ms; `warn`, no baja budget). **(P2)** JS
first-load home **~232KB gz** vs sub-budget ≤130KB — piso del stack mandado (Next 16 + React 19 + Framer Motion:
React+Next ~95–105KB, Framer ~50KB); **sin fuga server-only** (dompurify/zod importados sólo desde server, verificado);
CSS **8KB gz** (✓ ≤40KB); el gate autoritativo (Lighthouse Perf≥90) pasa a 95–96 porque el JS parsea rápido (TBT ≤34ms).
Detalle y recomendación (LazyMotion/feature-split para Fase 2) en `REVISION.md` §4.

**Paso 020 completo — QA INTEGRAL cross-engine contra el LDD (§7 QA integral, §8, DoD §13).** Sólo verificación y
correcciones (sin features, sin tocar `(payload)`/`collections`). **Cross-engine (Chromium+Firefox+WebKit):**
`playwright.config.ts` parametrizado por `PW_ENGINE` (`chromium` default en desarrollo con `next dev` + hot-reload;
`all` habilita los 3 motores). El cross-engine corre contra **build de PRODUCCIÓN** (`next build && next start`), no
`next dev`: prod pre-renderiza (rápido, sin ruido de HMR) — un solo `next dev` no aguanta 3 motores y WebKit agotaba el
`waitUntil:load`. **`workers:1` en cross-engine** (y CI): en 8 GB de RAM, 3 motores en paralelo contra un `next start`
disparaban el OOM killer (`npm run start … Killed:9`) a mitad de corrida; con 1 worker sólo vive **un navegador a la vez**
(pico = 1 browser + server), determinista en cualquier hardware a cambio de duración (~6.6 min). `retries:1` en
cross-engine/CI (flake de carga puntual —p.ej. click de overlay— NO oculta nada: el flaky se reporta). **3 divergencias
cross-engine corregidas (todas en el arnés/util, no en producto):** (1) **`e2e/helpers.ts` — aborts engine-agnósticos:**
la ignore-list de `requestfailed` sólo cubría `net::ERR_ABORTED` (Chromium); se generalizó a `NS_BINDING_ABORTED`
(Firefox) y `cancelled` (WebKit); además WebKit reporta los **prefetch RSC de `<Link>` abortados como `pageerror`**
("`?_rsc=…` due to access control checks") — se filtran por patrón exacto (`_rsc=` + "access control checks"), sin tragar
CORS reales. (2) **`e2e/content-sections.spec.ts` — accordion teclado:** Safari/WebKit **no tabula a `<button>`** salvo
"Full Keyboard Access" (ajuste de macOS) — NO es defecto de la app; el test usa la tecla canónica del patrón ARIA de
accordion (**ArrowDown**, foco roving por JS) en WebKit y mantiene **Tab** en Chromium/Firefox. (3) **`src/lib/utils.ts` —
BUG real de `cn`/tailwind-merge:** `twMerge` no conocía los tokens de tipografía propios (`text-display/h1/h2/h3` de
`tailwind.config.ts`), los trataba como `text-<color>` y **eliminaba el color** al combinar (`cn("text-foreground",
"text-h3")` perdía `text-foreground`); el `PriceTag` quedaba con color heredado y **fallaba contraste AA (axe) en WebKit
dark** (fg #1a1c1f/bg #14181d, ratio 1.04). Fix central: `extendTailwindMerge` registra `display/h1/h2/h3` en el grupo
`font-size` → el color sobrevive en todo el codebase. **Resultados verdes:** `test:e2e` **cross-engine 299 passed + 1
flaky** (chromium overlay, pasa al reintento — flake de carga, verificado 5/5 en aislamiento) **× 3 motores**;
`test:a11y` **27 passed**; `test:lh` exit 0 — **Perf 95/96/96 · A11y 100/98/100 · BP 100/100/100 · SEO 100/100/100**
(budgets §10 verdes), **CLS 0 · TBT 8-34ms** (asertos duros ✓), **LCP 2.77-2.94s** simulado en `warn` (mismo artefacto
Lantern del paso 019, real ~140ms); lint 0, typecheck 0, check:tokens OK, check:content OK. **PENDIENTE justificado
(heredado):** LCP lab-simulado 2.8-2.9s vs 2.5s (real 140ms). **REVISION.md se cierra en el paso 021.**

**DoD §13 (checklist verificado con evidencia):**
- ✅ **TXT tal cual, cero lorem/TBD** → `check:content` OK (104/104 TXT, sin faltantes injustificados) + `check:tokens` OK.
- ✅ **FRM-01/FRM-02 escriben lead válido y redirigen a `/gracias`** → `e2e/forms.spec.ts` lee `data/leads.jsonl` y valida
  `form_type` contacto/tasacion + `waitForURL(/\/gracias/)`.
- ✅ **Ambos temas AA** → axe 0 serias/críticas en dark+light (`a11y.spec.ts` + `qa-gate.spec.ts`, 3 motores).
- ✅ **Responsive paridad 320/390/768/1440/1920, cero scroll horizontal** → `qa-gate.spec.ts` (`scrollWidth ≤ clientWidth`
  en /, /vehiculos, detalle × 5 anchos × 3 motores).
- ✅ **Filtros de `/vehiculos` en URL, server-render, compartibles** → `catalog.spec.ts` (`?marca=`, `?estado=`,
  multi-valor, URL compartible server-rendered).

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Graphify

Grafo actualizado al cierre del paso 021 (`graphify . --update --code-only`): **688 nodos, 836 aristas, 81
comunidades** (1 archivo de código nuevo: `_dev/layout.tsx` —gating de producción—). Consultable con
`graphify query "<pregunta>"` / `graphify explain "<X>"` (también vía MCP `graphify`, `.mcp.json`).

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.env.example`
- `.gitignore`
- `.lighthouseci/assertion-results.json`
- `.lighthouseci/lhr-1784906592475.html`
- `.lighthouseci/lhr-1784906592475.json`
- `.lighthouseci/lhr-1784906604297.html`
- `.lighthouseci/lhr-1784906604297.json`
- `.lighthouseci/lhr-1784906615272.html`
- `.lighthouseci/lhr-1784906615272.json`
- `.lighthouseci/lhr-1784906625764.html`
- `.lighthouseci/lhr-1784906625764.json`
- `.lighthouseci/lhr-1784906636331.html`
- `.lighthouseci/lhr-1784906636331.json`
- `.lighthouseci/lhr-1784906646859.html`
- `.lighthouseci/lhr-1784906646859.json`
- `.lighthouseci/lhr-1784906657353.html`
- `.lighthouseci/lhr-1784906657353.json`
- `.lighthouseci/lhr-1784906667841.html`
- `.lighthouseci/lhr-1784906667841.json`
- `.lighthouseci/lhr-1784906678380.html`
- `.lighthouseci/lhr-1784906678380.json`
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
- `.lighthouseci/manifest.json`
- `.mcp.json`
- `ARQUITECTURA.md`
- `CLAUDE.md`
- `LDD.md`
- `data/leads.jsonl`
- `data/strings.json`
- `design-system/catalogoauto/MASTER.md`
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
- `lighthouserc.js`
- `next-env.d.ts`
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
- `prompts-raw.md`
- `public/fonts/OFL.txt`
- `public/fonts/space-grotesk-latin-ext-wght-normal.woff2`
- `public/fonts/space-grotesk-latin-wght-normal.woff2`
- `run-local.sh`
- `scripts/check-content.ts`
- `scripts/check-tokens.sh`
- `src/app/(frontend)/error.tsx`
- `src/app/(frontend)/globals.css`
- `src/app/(frontend)/icon.svg`
- `src/app/(frontend)/layout.tsx`
- `src/app/(frontend)/not-found.tsx`
- `src/app/(frontend)/opengraph-image.tsx`
- `src/app/(frontend)/page.tsx`
- `src/app/(frontend)/sitemap.ts`
- `src/app/(frontend)/tokens.css`
- `src/app/robots.ts`
- `src/components/blocks/ContactCta.tsx`
- `src/components/blocks/ContactForm.tsx`
- `src/components/blocks/Differentiators.tsx`
- `src/components/blocks/Faq.tsx`
- `src/components/blocks/FeaturedCatalog.tsx`
- `src/components/blocks/Hero.tsx`
- `src/components/blocks/HowItWorks.tsx`
- `src/components/blocks/Related.tsx`
- `src/components/blocks/Reveal.tsx`
- `src/components/blocks/TasacionForm.tsx`
- `src/components/blocks/Testimonials.tsx`
- `src/components/blocks/TrustBar.tsx`
- `src/components/ui/Accordion.tsx`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `… (inventario truncado)`
