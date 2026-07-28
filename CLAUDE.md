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

**Paso 022 completo — Instalación e integración base de Payload 3 + colección `users` + `/admin` (INICIO Fase 2).**
Payload **3.86.0** nativo en el mismo proyecto Next 16 (`payload`, `@payloadcms/db-postgres`, `@payloadcms/next`,
`@payloadcms/translations`, `graphql@16.14.2`, `sharp@0.35.3` — **todas fijadas exactas, sin `^`**; **Lexical NO instalado**
por decisión del CDD). **Postgres 16** por Docker (`docker-compose.yml`, único servicio `postgres`, `pgdata`, healthcheck
`pg_isready`, **`healthy` verificado**). **Config mínima:** `src/payload.config.ts` (adapter postgres `push: true` para dev,
`i18n` con locale `es` de `@payloadcms/translations/languages/es` + `fallbackLanguage: 'es'`, `titleSuffix '— Vértice
Automotores'`, `typescript.outputFile → src/payload-types.ts`), única colección `src/collections/Users.ts` (auth, campos
`name` + `role` admin/editor, access por rol). **Grupo `(payload)` aislado:** `layout.tsx` (RootLayout de Payload, importa
SOLO `@payloadcms/next/css` + su `importMap.js` — **cero imports de `(frontend)`/tokens/fuentes**, verificado: `bg-background`
y `tokens.css` = 0 en el HTML del admin; el `data-theme` presente es el propio de Payload), `admin/[[...segments]]/page.tsx`
+ `not-found.tsx`, `admin/importMap.js`, `api/[...slug]/route.ts` (REST), `api/graphql/route.ts`, `api/graphql-playground/route.ts`.
`next.config.ts` **nuevo** (Fase 1 no tenía) envuelto con `withPayload({})`. **DECISIÓN CLAVE:** se agregó `"type": "module"`
a `package.json` — el loader tsx bundled de Payload **no resuelve imports `.ts` relativos** en un proyecto CommonJS (fallaba
`generate:types` con `Cannot find module './collections/Users'`); es el setup canónico de Payload 3. Consecuencia: `lighthouserc.js`
(usa `module.exports`) **renombrado a `lighthouserc.cjs`** (lhci lo autodescubre) para seguir funcionando bajo ESM. `@payload-config`
→ `./src/payload.config.ts` en `tsconfig.json`. `payload-types.ts` ignorado en ESLint (archivo generado). Envs de Payload en
`.env.example`/`.env` **SIN `NEXT_PUBLIC_`** (`DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_ADMIN_EMAIL`, `PAYLOAD_ADMIN_PASSWORD`;
`.env` gitignored, secret real de 48 chars). Scripts nuevos: `payload`, `generate:types`. **Verificado end-to-end en `next dev`:**
`/admin` → **HTTP 200** (schema pusheado a Postgres), primer usuario admin creado (`POST /api/users/first-register` → "Primer
usuario registrado exitosamente" — confirma i18n `es`), **login OK** (`POST /api/users/login` → "Autenticación Exitosa", `role:
admin`, token emitido). **Frontend intacto:** `/` y `/vehiculos` → 200. **Gates verdes:** `generate:types` OK, typecheck **0**,
lint **0** (limpio), **smoke Fase 1 60/60 passed**. NO se tocó `(frontend)`, `src/content/*`, componentes ni textos. Colecciones
02–05 y globals/seed/migración quedan para los pasos siguientes. **Graphify:** 754 nodos · 907 aristas · 94 comunidades.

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

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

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
- `… (inventario truncado)`
