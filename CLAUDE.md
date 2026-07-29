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

**Paso 024 completo — Colecciones de home + `leads` (5 nuevas colecciones repetibles + persistencia de formularios).**
5 colecciones nuevas creadas en `src/collections/`: `Features` (versions.drafts, grupo Home), `Steps` (público, grupo Home),
`Testimonials` (versions.drafts, grupo Home, default columns), `Faq` (versions.drafts, grupo Home), `Leads` (timestamps,
grupo Contactos, acceso autenticado, sin read público). Registradas en `payload.config.ts` con orden final del CDD:
[Users, Media, Leads, Vehiculos, Marcas, Features, Steps, Testimonials, Faq, SearchRangosAnio, SearchRangosPrecio].
**Features/Steps/Testimonials/Faq:** campos idénticos a spec — `codigo` (unique, no-update), `icono` (lucide), `titulo`/`pregunta`,
texto/respuesta, `order` (step 1). **Testimonials:** min/max rating 1-5, defaultColumns ['nombre','ubicacion','rating'].
**Steps:** access read=public (único que lo es). **Leads — persistencia de formularios:** 
campos condicionales funcionales (`admin.condition` según `formType`): `mensaje`/`vehiculoInteres` solo si contacto,
`marcaAuto`/`modeloAuto`/`anioAuto`/`kmAuto` solo si tasacion. `userAgent` readOnly, `status` defaultValue 'nuevo', 
`privacidad` required, `formType` select (contacto|tasacion). **Acceso:** Leads NO es público — access.read=authenticated,
verificado con curl sin sesión → "No tienes permiso para realizar esta acción."; Features/Testimonials/Faq retornan
solo publicados a público (readPublished), autenticados ven drafts. Steps 100% público. 
**Verificado:** `generate:types` OK, typecheck 0, lint 0, smoke 60/60 passed (frontend sin tocar). 
Condicionales de campos visibles en admin. No se migró UI ni src/content. **Graphify:** 798 nodos · 954 aristas · 83 comunidades.

**Paso 023 completo — Colecciones de catálogo: `vehiculos`, `marcas`, rangos de búsqueda y `media`.**
5 colecciones nuevas registradas en `payload.config.ts` (orden: `Users, Media, Vehiculos, Marcas, SearchRangosAnio,
SearchRangosPrecio` — `Leads`/`Features`/`Steps`/`Testimonials`/`Faq` quedan para pasos siguientes, respetando el orden
final del CDD). `src/collections/access.ts` **nuevo** con helpers compartidos: `authenticated` (`req.user` truthy),
`admin` (`role==='admin'`), `readPublished` (público ve solo `_status==='published'`; autenticado ve todo — requiere
`versions.drafts`). **`Vehiculos`** (`versions:{drafts:true}`, grupo Catálogo): 13 campos 1:1 con `src/content` +
relación `marca→marcas` (required) + `galeria` (array, minRows 1, `color` valida hex `/^#[0-9A-Fa-f]{6}$/` — excepción
documentada: dato de contenido, no token de UI). **DECISIÓN CLAVE — mecanismo de draft/published:** esta versión de
Payload (3.86.0) con `versions.drafts:true` NO requiere (ni expone como campo declarado) un `status` explícito: inyecta
internamente `_status` (`draft`/`published`), consultable vía `where:{ _status:{ equals:'published' } }` y aceptado tal
cual en creates/updates de la API. Verificado con curl: `_status:'published'` en el body de un POST se persiste y el
doc aparece en `GET /api/vehiculos` sin token; **todas las queries del frontend en pasos siguientes deben usar
`_status`, no un campo `status` propio**, para esta colección. `codigo` (en `Vehiculos` y `Marcas`) usa
`access:{update:()=>false}` en vez de `admin.readOnly` estático — bloquea edición post-creación a nivel de datos (API
incluida), no solo en el panel. **`Media`:** sin campo nativo de límite de tamaño en `UploadConfig` de esta versión de
Payload (no existe `upload.filesize`/`limits`); el máx. 4MB se aplica con un hook `beforeValidate` que lanza error si
`req.file.size` lo excede. **Verificado end-to-end contra Postgres real** (no mocks): login admin, create `marca`,
create `vehiculo` sin `marca` → 400 con mensaje en español ("Este campo es obligatorio"), `anio` fuera de rango
(1800) → 400, `galeria.color` no-hex (`"nothex"`) → 400, `vehiculo` válido con `_status:'published'` → 201 y visible
en lectura pública sin token; datos de prueba borrados después (sin seed real — eso es el paso 06). **Gates verdes:**
`generate:types` OK, typecheck **0**, lint **0**, **smoke 60/60 passed**. `/` y `/vehiculos` intactos (200). NO se tocó
`(frontend)`, `src/content/*`, componentes ni textos; `media` sin conectar a ningún render. **Graphify:** 778 nodos ·
935 aristas · 80 comunidades.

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
