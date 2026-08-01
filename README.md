# Vértice Automotores — Sistema para Autolotes (Catálogo Visual)

Landing + catálogo visual de vehículos para un autolote. **Fase 1 (frontend)**: sitio
completo en Next.js App Router, contenido tipado en `src/content/` (CMS-Ready), formularios
end-to-end a `data/leads.jsonl`, theming dual (dark principal), SEO/OG por código y arnés de
verificación (E2E cross-engine + axe + Lighthouse). **Sin base de datos**: Payload + PostgreSQL
llegan en la Fase 2 (ver más abajo), con el shape de datos ya diseñado desde este código.

## Stack

- **Next.js 16** (App Router, RSC-first, Turbopack) · **React 19** · **TypeScript strict**
- **Tailwind CSS 4** (tokens semánticos por CSS var, tema dual sin FOUC)
- **shadcn/Radix** (Dialog, Accordion, Slot) para primitivas accesibles
- **Framer Motion 12** (micro-interacciones; todas respetan `prefers-reduced-motion`)
- **Zod** (validación server-side de formularios) · **isomorphic-dompurify** (sanitización JSON-LD)
- Verificación: **Playwright** (Chromium+Firefox+WebKit), **@axe-core/playwright**, **Lighthouse CI**

## Instalación

### Docker (recomendado — clon limpio a producción)

```bash
cp .env.example .env          # completar PAYLOAD_SECRET y credenciales admin
docker compose up -d postgres # 1) base disponible para el build
docker compose build          # 2) build standalone (prerromea rutas ISR contra la DB)
docker compose up -d          # 3) migra + siembra (idempotente) + sirve
# sitio  → http://localhost:3000       admin → http://localhost:3000/admin
```

El servicio `app` es un build **multi-stage** de Next `output:'standalone'`, corre como
usuario **non-root** (`nextjs`) y al primer arranque ejecuta `payload migrate` (esquema por
migraciones versionadas de `src/migrations/`) y siembra solo si la base está vacía
(idempotente — no revierte ediciones del panel en reinicios). Ver `docker-entrypoint.sh`.
Reinstalación desde cero: `docker compose down -v && docker compose up -d`.

### Local (dev, sin Docker)

```bash
# 1. Dependencias (versiones fijadas en package-lock.json)
npm install

# 2. Variables de entorno
cp .env.example .env
#   DATABASE_URI          → PostgreSQL (localhost:5432 en dev; ver docker-compose.yml)
#   PAYLOAD_SECRET        → firma de tokens/cookies de Payload (≥ 32 chars)
#   PAYLOAD_ADMIN_EMAIL / PAYLOAD_ADMIN_PASSWORD → admin sembrado
#   NEXT_PUBLIC_SERVER_URL / NEXT_PUBLIC_SITE_URL → URL pública (no secreta)

# 3. Base + seed (requiere Postgres arriba: docker compose up -d postgres)
npm run generate:types && npm run seed

# 4. Desarrollo
npm run dev            # http://localhost:3000
```

> Persistencia de leads: desde la Fase 2 viven en Postgres (colección `leads`), no en
> `data/leads.jsonl`. La variable `LEADS_FILE` fue retirada.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Turbopack, hot-reload). |
| `npm run build` | Build de producción. |
| `npm run start` | Sirve el build de producción (`next start`). |
| `npm run lint` | ESLint. |
| `npm run typecheck` | `tsc --noEmit` (TS strict). |
| `npm run test:e2e` | E2E Playwright. Chromium por defecto; `PW_ENGINE=all` corre los 3 motores contra un build de producción. |
| `npm run test:e2e:smoke` | Subconjunto `@smoke`. |
| `npm run test:a11y` | axe-core sobre las vistas/estados/temas (`@a11y`). |
| `npm run test:lh` | Lighthouse CI (mobile) contra `next start`, con budgets del §10. |
| `npm run check:content` | Verifica que cada `TXT` del LDD esté renderizado (cero implícitos/TBD/lorem). |
| `npm run check:tokens` | Verifica reglas de seguridad/estilo (sin hex en className, sin secretos `NEXT_PUBLIC_`, etc.). |

## Estructura de carpetas

```
src/
├── app/
│   ├── (frontend)/          # sitio público (RSC-first)
│   │   ├── layout.tsx        # shell, theming anti-FOUC, metadata base
│   │   ├── page.tsx          # home (SEC-01..08)
│   │   ├── vehiculos/        # /vehiculos (catálogo) y /vehiculos/[slug] (detalle)
│   │   ├── gracias|privacidad|terminos/
│   │   ├── opengraph-image.tsx · icon.svg · sitemap.ts
│   │   └── _dev/             # kitchen-sinks SÓLO dev — 404 en producción (layout gating)
│   └── robots.ts
├── components/
│   ├── ui/                   # 19 componentes canónicos (CMP-01..19)
│   └── blocks/               # secciones compuestas (Hero, FeaturedCatalog, Faq, forms…)
├── content/                  # CONTENIDO TIPADO (CMS-Ready) — ver contrato abajo
├── lib/
│   ├── actions/leads.ts      # Server Actions FRM-01/02 → data/leads.jsonl
│   ├── assets/               # assets por código (logo, atmósfera, render de vehículo, avatar)
│   ├── seo.ts · format.ts · motion.ts · utils.ts
└── ...
e2e/                          # specs Playwright + helpers
shots/                        # evidencia visual (secciones × breakpoints × temas)
data/leads.jsonl              # sink de leads (Fase 1)
```

## Contrato de contenido (`src/content/` = CMS-Ready)

Todo el texto e info visible sale de `src/content/` — **cero strings hardcodeados** en JSX.
Cada módulo (`hero.ts`, `vehiculos.ts`, `faq.ts`, `stats.ts`, …) exporta datos **tipados** cuyo
shape modela **1:1 la futura colección de Payload**. Para editar textos/vehículos en Fase 1:
editá el módulo correspondiente en `src/content/` (los tipos guían los campos válidos) y
`npm run check:content` valida que no falte ningún `TXT` del LDD.

## Arnés de verificación

```bash
npm run lint && npm run typecheck          # estático
npm run check:tokens && npm run check:content
npm run test:a11y                          # axe (0 serias/críticas)
PW_ENGINE=all npm run test:e2e             # E2E en Chromium+Firefox+WebKit (build prod)
npm run test:lh                            # Lighthouse mobile (budgets §10)
```

## Qué llega en la Fase 2

La Fase 1 está **diseñada para que la Fase 2 no requiera refactor de UI**:

- **Payload CMS + PostgreSQL** integrados como ruta nativa de Next (`src/app/(payload)/`,
  `src/collections/` — hoy inexistentes por diseño).
- **Contenido:** los módulos de `src/content/` se convierten en **colecciones de Payload** y sus
  valores en **seeds**; el frontend migra los imports a la API local `getPayload` **sin cambiar el
  shape** de los datos.
- **Leads:** `appendLead()` (hoy escribe `data/leads.jsonl`) se reemplaza por
  `await payload.create({ collection: "leads", data: lead })` — el resto de FRM-01/02 no cambia.
- **Imágenes:** el render procedural `AST-05` (`{ alt }` estable) se sustituye por **uploads**
  reales de Payload sin tocar los componentes que lo consumen.
- Variables `DATABASE_URI` / `PAYLOAD_SECRET` (hoy comentadas en `.env.example`) se activan.

Ver `ARQUITECTURA.md` (§ Contrato CMS-Ready) y `REVISION.md` para el detalle del gate humano.
