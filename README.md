# Vértice Automotores — Sistema para Autolotes (Catálogo Visual + CMS)

Landing + catálogo visual de vehículos para un autolote, **con panel de administración**.
El sitio público corre en **Next.js App Router** (RSC-first) y todo su contenido —textos,
vehículos, secciones de home, leads— se administra desde **Payload CMS sobre PostgreSQL**.
El comprador edita el sitio sin tocar código: carga vehículos, cambia textos, gestiona los
contactos recibidos y exporta leads a CSV, todo desde `http://localhost:3000/admin`.

Producto terminado en dos fases:

- **Fase 1 (frontend, aprobada):** sitio completo, contenido tipado en `src/content/`
  (contrato CMS-Ready), formularios end-to-end, theming dual (dark principal), SEO/OG por
  código y arnés de verificación (E2E cross-engine + axe + Lighthouse).
- **Fase 2 (CMS, completa):** Payload CMS + PostgreSQL integrados como ruta nativa de Next.
  Las colecciones replican **1:1** el shape de `src/content/`; los valores de `src/content/`
  son los **seeds**; el frontend lee vía **API local `getPayload`** (sin `fetch('/api')`) y
  los leads persisten en la base. **La UI aprobada en la Fase 1 no cambió.**

## Stack

- **Next.js 16** (App Router, RSC-first, Turbopack) · **React 19** · **TypeScript strict**
- **Payload CMS 3.86** + **PostgreSQL 16** (`@payloadcms/db-postgres`, API local `getPayload`)
- **Tailwind CSS 4** (tokens semánticos por CSS var, tema dual sin FOUC)
- **shadcn/Radix** (Dialog, Accordion, Slot) para primitivas accesibles
- **Framer Motion 12** (micro-interacciones; todas respetan `prefers-reduced-motion`)
- **Zod** (validación server-side de formularios) · **isomorphic-dompurify** (sanitización JSON-LD)
- **Docker** multi-stage (Next `output:'standalone'`, non-root) + `docker-compose`
- Verificación: **Playwright** (Chromium+Firefox+WebKit), **@axe-core/playwright**, **Lighthouse CI**

## Instalación

### Docker (recomendado — de clon limpio a producción)

Requiere Docker con Compose v2.

```bash
cp .env.example .env          # completar los secretos (ver tabla §Variables de entorno)
docker compose up -d postgres # 1) Postgres disponible (el build de ISR lo necesita)
docker compose build          # 2) build standalone (prerromea las rutas que leen Payload)
docker compose up -d          # 3) migra + siembra (idempotente) + sirve
# sitio  → http://localhost:3000        admin → http://localhost:3000/admin
```

**Por qué tres pasos:** Next prerromea (ISR) las rutas RSC que leen Payload, así que el
*build* necesita un Postgres sembrado (lo alcanza vía `host.docker.internal:5432`, por eso se
levanta primero). El secreto usado en el build es **desechable** (un ARG; la etapa intermedia
se descarta) — el `PAYLOAD_SECRET` real se inyecta en runtime por `env_file`, nunca queda en
la imagen. El servicio `app` corre como usuario **non-root** (`nextjs`).

En el **runtime no hay pasos manuales**: al primer arranque el `docker-entrypoint.sh` ejecuta
`payload migrate` (esquema por migraciones versionadas de `src/migrations/`) y luego siembra
**solo si la base está vacía** (idempotente — no revierte ediciones del panel en reinicios).

Reprovisionar desde cero (una vez construida la imagen):

```bash
docker compose down -v && docker compose up -d   # borra el volumen, re-migra y re-siembra
```

### Local (dev, sin Docker)

```bash
npm ci                              # dependencias con versiones fijadas (package-lock.json)
cp .env.example .env               # DATABASE_URI apunta a localhost:5432
docker compose up postgres -d      # solo la base
npm run generate:types             # tipos de Payload (src/payload-types.ts)
npm run seed                       # siembra desde src/content/ (idempotente)
npm run dev                        # http://localhost:3000  ·  admin en /admin
```

> En dev, Payload usa *push* de esquema en caliente (`PAYLOAD_PUSH`); en el Docker de
> producción el esquema se aplica por **migraciones** (`PAYLOAD_PUSH=false`).
> Los leads persisten en Postgres (colección `leads`), no en un archivo — `LEADS_FILE`
> fue retirada.

## Personalización para el comprador (guía del panel `/admin`)

Entrá a `http://localhost:3000/admin` con el email/clave del `.env`
(`PAYLOAD_ADMIN_EMAIL` / `PAYLOAD_ADMIN_PASSWORD`). El panel está en español y agrupado por
secciones en la barra lateral.

- **Cambiar la contraseña (primero de todo):** clic en tu email (abajo a la izquierda) →
  tu perfil → cambiar la contraseña. La clave sembrada es de arranque, cambiala tras el
  primer login.
- **Editar textos del sitio** — grupo **«Textos del sitio»**: son *globals* (un único
  registro cada uno) para el Hero, la navegación, la barra de confianza, los encabezados de
  sección, el anuncio superior, las etiquetas de la UI, los textos de formularios, las
  páginas legales y las de error. Editás el texto, **Guardás** y **Publicás**.
- **Cargar / editar vehículos** — grupo **«Catálogo» → Vehículos**: creá un vehículo, cargá
  marca, modelo, año, precio, kilometraje, estado, etc. El vehículo nace como **borrador**
  (*draft*): no aparece en el sitio hasta que le das **Publicar**. Para retirarlo del sitio
  sin borrarlo, volvelo a borrador. Las **marcas** se administran en «Catálogo → Marcas».
- **Gestionar la Home** — grupo **«Home»**: **Features** (diferenciales), **Steps** (cómo
  funciona), **Testimonials** (testimonios) y **Preguntas** (FAQ). Cada ítem tiene un campo
  **Orden** que controla cómo se listan.
- **Ver y exportar contactos** — grupo **«Contactos» → Leads**: cada envío de los
  formularios de contacto y tasación queda acá, con su tipo, datos y **estado** (nuevo /
  contactado / …). Usá los **Filtros** nativos del panel (por tipo, estado, fecha) y el
  botón **Exportar CSV** para descargar los resultados filtrados.
- **Roles:** **admin** tiene control total (incluye crear/editar usuarios). **editor** puede
  editar y publicar contenido y gestionar leads, y editar **solo su propio** perfil, pero
  **no** puede crear/borrar usuarios ni editar el perfil de otro. Creá editores desde
  «Sistema → Usuarios» (solo admin).

## Estructura del proyecto

```
src/
├── app/
│   ├── (frontend)/          # sitio público (RSC-first) — lee Payload vía getPayload
│   │   ├── layout.tsx        # shell, theming anti-FOUC, metadata base
│   │   ├── page.tsx          # home (SEC-01..08)
│   │   ├── vehiculos/        # /vehiculos (catálogo) y /vehiculos/[slug] (detalle)
│   │   ├── gracias|privacidad|terminos/ · opengraph-image · sitemap.ts
│   │   └── _dev/             # kitchen-sinks SÓLO dev — 404 en producción
│   ├── (payload)/           # panel /admin y API de Payload (rutas nativas de Next)
│   └── robots.ts
├── collections/             # Payload: Vehiculos, Marcas, Features, Steps, Testimonials,
│   │                         #   Faq, Leads, Users, Media, SearchRangos* + access.ts
│   └── globals/             # Site, Nav, Hero, TrustBar, SectionHeadings, UiLabels,
│                             #   FormCopy, Announcement, Legal, ErrorPages
├── components/
│   ├── ui/                   # componentes canónicos (CMP-01..19)
│   ├── blocks/               # secciones compuestas (Hero, FeaturedCatalog, Faq, forms…)
│   └── admin/                # ExportLeadsButton (UI del panel)
├── content/                  # CONTENIDO TIPADO — contrato 1:1 con las colecciones y fuente de los seeds
├── lib/
│   ├── actions/leads.ts      # Server Action FRM-01/02 → payload.create('leads')
│   ├── revalidation.ts       # hooks afterChange → revalidatePath (ISR on-demand)
│   ├── assets/               # assets por código (logo, atmósfera, VehicleRender, avatar)
│   └── seo.ts · format.ts · vehiculos.ts · motion.ts · utils.ts
├── migrations/              # migración inicial versionada (esquema de producción)
├── seed/index.ts            # seed idempotente desde src/content/
└── payload.config.ts
e2e/                          # specs Playwright + helpers   ·   shots/  evidencia visual
Dockerfile · docker-compose.yml · docker-entrypoint.sh
```

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack, hot-reload). |
| `npm run build` | Build de producción. |
| `npm run start` | Sirve el build de producción (`next start`). |
| `npm run generate:types` | Genera `src/payload-types.ts` desde el esquema de Payload. |
| `npm run seed` | Siembra la base desde `src/content/` (idempotente). |
| `npm run lint` | ESLint. |
| `npm run typecheck` | `tsc --noEmit` (TS strict). |
| `npm run test:e2e` | E2E Playwright. Chromium por defecto; `PW_ENGINE=all` corre los 3 motores. |
| `npm run test:e2e:smoke` | Subconjunto `@smoke`. |
| `npm run test:e2e:cms` | Suite CMS: `cms.spec` + `leads-admin.spec` (`--workers=1`). |
| `npm run test:a11y` | axe-core sobre vistas/estados/temas (`@a11y`). |
| `npm run test:lh` | Lighthouse CI (mobile) contra `next start`, con los budgets del §10. |
| `npm run check:content` | Verifica que cada `TXT` del LDD esté renderizado (sin implícitos/TBD/lorem). |
| `npm run check:tokens` | Reglas de seguridad/estilo (sin hex en className, sin secretos `NEXT_PUBLIC_`, sin `fetch('/api')`, etc.). |

## Variables de entorno

Todas viven en `.env` (copiá `.env.example`). **Ningún secreto lleva prefijo `NEXT_PUBLIC_`**
(los `NEXT_PUBLIC_*` son solo URLs públicas y se exponen al navegador a propósito).

| Variable | Ámbito | Descripción |
|---|---|---|
| `DATABASE_URI` | server (secreto) | Conexión a PostgreSQL. En `docker-compose` el host es el servicio `postgres` (el compose sobrescribe el valor); en dev, `localhost:5432`. |
| `PAYLOAD_SECRET` | server (secreto) | Firma de tokens/cookies de Payload (≥ 32 chars). Cambiar en cualquier despliegue real. |
| `PAYLOAD_ADMIN_EMAIL` | server (secreto) | Email del admin sembrado al primer arranque. |
| `PAYLOAD_ADMIN_PASSWORD` | server (secreto) | Clave del admin sembrado. Cambiala tras el primer login. |
| `NEXT_PUBLIC_SERVER_URL` | público | URL base del servidor (admin, API, callbacks). |
| `NEXT_PUBLIC_SITE_URL` | público | URL canónica del sitio (OG, sitemap, JSON-LD). |
| `PAYLOAD_PUSH` | server (opcional) | `false` en el Docker de prod → esquema por migraciones; sin definir en dev → *push* en caliente. |

**Seguridad:** `.env.example` trae solo *placeholders* (`change-me-32-chars…`, `ChangeMe123!`),
nunca valores reales. `check:tokens` falla el build si aparece un secreto con `NEXT_PUBLIC_`.

## Verificación

```bash
npm run lint && npm run typecheck            # estático (0 / 0)
npm run check:tokens && npm run check:content
npm run test:a11y                            # axe (0 serias/críticas)
npm run test:e2e:cms                          # suite CMS (login→editar→publicar, leads, CSV)
PW_ENGINE=all npm run test:e2e               # E2E en Chromium+Firefox+WebKit contra el Docker
npm run test:lh                              # Lighthouse mobile (budgets §10)
```

Estado verificado en el cierre de la Fase 2 (pasos 15–17 del pipeline CMS):

- **E2E cross-engine contra el Docker de producción** (`PW_ENGINE=all`, `next start` del
  contenedor): **291 passed · 0 failed · 22 skipped** (Chromium/Firefox/WebKit; los skips son
  capturas gateadas a Chromium + variantes reduced-motion).
- **Lighthouse (mobile, 3× por ruta pública, `/admin` excluido):** Perf ≥ 93, A11y ≥ 98,
  CLS 0 en `/`, `/vehiculos` y `/vehiculos/[slug]`. (LCP 2.9–3.1 s = *warning*, techo del
  Lantern del entorno, documentado; no es error.)
- **Regresión visual:** re-captura vs `shots/` (147 imágenes comunes) sin regresión
  (máx 0.0068 % < umbral 0.5 %).
- **Docker desde limpio** (`down -v && up -d`): migra + siembra + sirve sin pasos manuales;
  counts del contrato **12/8/4/3/3/5/4/3** (vehiculos/marcas/features/steps/testimonials/faq/
  rangos-año/rangos-precio) + 1 admin; `/`, `/admin` y `/vehiculos/[slug]` → 200.

## Notas de arquitectura y alcance

- **Draft / Published + revalidación:** los vehículos y globals con borrador solo aparecen en
  el sitio cuando están **publicados**. Al publicar/editar, hooks `afterChange`
  (`src/lib/revalidation.ts`) disparan `revalidatePath` → **ISR on-demand** (el sitio se
  actualiza sin rebuild). Fuera del ciclo de request de Next (seed, tests) la revalidación se
  omite de forma segura.
- **Contrato CMS-Ready:** `src/content/` sigue siendo la fuente de verdad del *shape* y de los
  *seeds*. Las páginas RSC leen por **API local `getPayload`** (cero `fetch('/api')`); la única
  mutación es la Server Action de leads (`src/lib/actions/leads.ts`, `use server`).
- **Media (preventivo):** existe la colección `Media` (uploads con validación de tipo/tamaño)
  pero **no está conectada al render**: las imágenes de vehículos siguen siendo el render
  procedural `VehicleRender` (AST-05, `alt` estable). Es infraestructura lista para fotos
  reales, sin cambiar los componentes que la consumirían.
- **Sugerencias fuera de alcance (documentadas, NO implementadas):** conectar `Media` con
  **fotos reales** de vehículos y adoptar **`LazyMotion`** de Framer Motion para reducir el
  bundle de animación. Ninguna de las dos se implementó — quedan como próximos pasos.

Ver `ARQUITECTURA.md` (stack obligatorio, estructura y reglas de seguridad),
`CDD.md`/`LDD.md` (contrato de contenido y capas) y `REVISION.md` (gate humano de la Fase 1).
