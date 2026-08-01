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

**Flake VISUAL resuelto en el arnés, no aflojando el umbral ni tocando UI aprobada.** Contra el Docker de prod la comparación pixel arrancó con **24 imágenes** al 70–99% de diferencia. Investigado (no asumido): NO era regresión de la migración sino **capturas atrapando estados NO asentados**. Tres causas y sus arreglos (todos en `e2e/`): (1) **Counter (ANM-10) y Reveal leen `useReducedMotion()` al MONTAR** → si el screenshot le gana al rAF, la sección queda a opacidad intermedia / el contador a media cuenta (baseline "22+/7%", actual "23+/8%"). Fix: `emulateMedia({reducedMotion:'reduce'})` **ANTES del primer `goto`** en cada test de captura → los componentes nacen en su estado FINAL (el mismo que valida la batería `@a11y` de reduced-motion; NO cambia el diseño). (2) **`fullPage` + reveals por IntersectionObserver**: el scroll-stitch los re-dispara; reduced-motion lo elimina. (3) **navbar sticky con `backdrop-blur`** (al scrollear) se solapa sobre el tope de las tomas de SECCIÓN y muestrea contenido detrás → no determinista; + el ícono sol/luna del `ThemeToggle` sincroniza en un tick de hidratación variable. Fix: `ocultarHeaderSticky` (`visibility:hidden` en `<header>`) en las tomas de sección (el navbar se captura aparte, determinista, en `shell.spec`). Helpers nuevos en `e2e/helpers.ts`: `capturaEstable` (reduced-motion + `fonts.ready` + settle) y `ocultarHeaderSticky`; `shot()` pasa por `capturaEstable`. Resultado: 147/147 < 0.007%, determinista corrida-a-corrida. `check-content.ts`: quitados de PENDING los TXT de formularios (ya en `src/content/leads.ts`).

**Paso 037 completo — Docker y empaquetado: Dockerfile multi-stage non-root + compose + migraciones+seed al arranque.**
`docker compose down -v && docker compose up -d` desde estado limpio: postgres + app **healthy**, `/` y `/admin` y `/vehiculos/[slug]` responden **200**, base **migrada** (1 registro en `payload_migrations`: `20260801_150524_initial`) y **sembrada** con los counts del contrato **12/8/4/3/3/5/4/3** (vehiculos/marcas/features/steps/testimonials/faq/rangosAnio/rangosPrecio) + 1 admin. Idempotencia verificada: `restart app` → migrate no-op, **seed omitido** (`ya sembrada (12 vehículos)`), counts sin cambios. Imagen corre **non-root** (`docker exec … whoami` = `nextjs`). `npm audit --omit=dev`: **0 críticas** (gate verde); 3 high + 6 moderate + 1 low **documentadas** (todas transitivas vía `next` → `postcss`/`sharp`; el fix exige `next@16.2.12`, fuera del rango fijado). lint 0 · typecheck 0.
**Piezas:** `next.config.ts` +`output:'standalone'`. `payload.config.ts` `push: process.env.PAYLOAD_PUSH !== 'false'` (dev=push en caliente; prod Docker `PAYLOAD_PUSH=false` → esquema por migraciones). Migración inicial generada con `payload migrate:create` (41 tablas + enums; versionada en `src/migrations/`). `Dockerfile` 3 etapas (deps→build→runtime): el runtime copia el standalone (server.js) **y** `node_modules` completos + `src` para que el bootstrap corra `payload migrate` (CLI) y el seed (`tsx`); `USER nextjs`, `HEALTHCHECK` a `127.0.0.1:3000`. `docker-entrypoint.sh`: migrate → seed **solo si base vacía** (guard con `pg` que cuenta vehiculos) → `node server.js`. `docker-compose.yml`: postgres (pg_isready) + app (`depends_on: service_healthy`, `env_file .env`, `DATABASE_URI` **override a host `postgres`**, healthcheck a `/`). `.dockerignore`, `.env.example` final (DATABASE_URI, PAYLOAD_SECRET, PAYLOAD_ADMIN_EMAIL/PASSWORD, NEXT_PUBLIC_SERVER_URL, NEXT_PUBLIC_SITE_URL — **sin LEADS_FILE, sin secretos NEXT_PUBLIC_**). README con instalación Docker.
**Dos hallazgos resueltos en producto, no aflojando asserts:** (1) **build ISR necesita DB+secret**: Next prerromea las rutas RSC que leen Payload → el `build` recibe `DATABASE_URI` (Postgres sembrado, alcanzado por `host.docker.internal` con `extra_hosts: host-gateway`) y un `PAYLOAD_SECRET` **de build desechable** (ARG, no el real; la etapa intermedia se descarta, el runtime recibe el secreto real por `env_file`) — cero cambios de render, sin secreto en la imagen final. (2) **healthcheck `localhost` fallaba**: dentro del contenedor `localhost`→`::1` (IPv6) pero el server standalone escucha en IPv4 `0.0.0.0` → `connection refused`; fijado a `127.0.0.1:3000` en Dockerfile y compose. (Base image `node:22-alpine` en vez de `20`: `20-alpine` no estaba local y la red a docker.io agotaba timeout; 22 satisface Node ≥20 de Next 16/Payload 3.)

**Paso 036 completo — QA gate del CMS (Chromium): E2E CMS + leads-admin + draft/published, axe, validadores.**
Toda la batería verde: `test:e2e:cms` 5/5 (`e2e/cms.spec.ts` login→editar hero en el panel→publicar→reflejar en `/`→revertir + 2 @smoke draft/published; `e2e/leads-admin.spec.ts` ContactForm→lead visible con status:nuevo + Exportar CSV descarga con filas), `test:a11y` 27/27, `check:content` OK (124/135, 11 PENDING justificados), `check:tokens` OK, `test:e2e:smoke` 62/62 (antes 60: los 2 @smoke de `cms.spec.ts` suman, no es regresión). Validadores: 0 `fetch('/api')` en RSC, `getPayload` Local API en todas las páginas RSC, mutación solo por Server Action (`src/lib/actions/leads.ts`), 0 secretos `NEXT_PUBLIC_`. lint 0 · typecheck 0.
**Flake de contención resuelto en el producto, no en el test.** Bajo `next dev` con 2 workers, la 1ª navegación autenticada de un worker rebotaba a `/admin/login` mientras el otro worker compilaba rutas admin en frío (el snapshot del fallo mostraba el form de login). Dos arreglos: (1) `loginAdmin` (`e2e/helpers.ts`) ahora **confirma sesión positivamente** — tras salir de `/login` espera que `#field-email` quede en `count 0` y que la URL no sea `/admin/login`; si rebota, reintenta (elimina el "return espurio"); (2) `test:e2e:cms` corre con `--workers=1` (mismo criterio que el gate cross-engine del §config de `playwright.config.ts`: correr compilaciones admin en frío en paralelo contra un solo `next dev` satura → serial = determinista; ningún assert se aflojó). El 1er `toHaveValue(headlineOriginal)` de `cms.spec.ts` usa `timeout:20_000` (igual que leads-admin) por el 1er compile de la vista del global — el valor esperado NO cambia.
**Drift de datos corregido (precondición "base sembrada").** El registro id 13 tenía slug `chevrolet-cruze-2025` (codigo `v-012`, marca_id NULL) en lugar del contrato `src/content/vehiculos.ts` → `chevrolet-cruze-2020`; rompía `e2e/seo.spec.ts` (sitemap exige todos los `SLUGS_TODOS`). El `upsert`-by-slug del seed NO reconciliaba (slug distinto → intentaba CREATE → choque UNIQUE en `codigo v-012`); `seed --fresh` dejaba vehiculos intactos (su delete no limpia la tabla de versiones). Fix: borrar el registro drifteado vía Local API + `npm run seed` normal → recrea `chevrolet-cruze-2020`. DB alineada: 12 vehiculos (12 published), 8 marcas (= contenido), FK marca válidas.

**Paso 035 completo — Admin UX: roles/access, agrupación, vista de leads + export CSV.**
La matriz §1.12, `admin.group` y `defaultColumns` YA venían aplicados de pasos previos (07–13); este paso
cerró lo que faltaba. Se añadió el helper reutilizable `selfOrAdmin` en `src/collections/access.ts`
(`req.user?.role==='admin' || req.user?.id===id`) y `Users.ts` pasó de funciones inline a los helpers
centralizados (`read: authenticated`, `create/delete: admin`, `update: selfOrAdmin` → editor solo edita su
perfil; verificado). Los 10 globals usan `update: authenticated` (editor edita/publica textos, no hay delete
de globals). `leads` recibió `admin.listSearchableFields: [nombre, telefono, email, vehiculoInteres,
marcaAuto, modeloAuto]` (los filtros formType/status/rango-createdAt salen del panel "Filtros" nativo →
`?where[...]` en la URL).

> (CLAUDE.md podado automáticamente por el orquestador para ahorrar tokens)

## Inventario Físico de Archivos

(sincronizado por el orquestador — no editar a mano)

- `.dockerignore`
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
- `… (inventario truncado)`

## Graphify

(sincronizado por el orquestador — no editar a mano)

- Último `graphify . --update --code-only` (paso 038): 893 nodos, 1071 aristas, 110 comunidades — 11 archivos de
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
