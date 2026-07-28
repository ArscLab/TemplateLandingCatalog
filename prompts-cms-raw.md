# Secuencia de prompts de ejecución — FASE 2: Integración de Payload CMS sobre el frontend aprobado

> Producto: **Vértice Automotores** (Blueprint 1 — catálogo visual para autolotes).
> Cada prompt es autónomo, listo para pegar uno por uno en Claude Code (ejecutor económico).
> Regla rectora: **misma UI, mismo píxel, mismo texto** — solo cambia el origen de datos (`src/content/*` → Payload/PostgreSQL vía Local API en RSC).

---

## 1. Resumen de arquitectura técnica de la integración

**Stack CMS objetivo (versiones ESTABLES, se fijan en el Prompt 01 tras `npm view <pkg> version`):**

- `payload` — última estable de la línea **3.x** (integración nativa en el mismo proyecto Next 16 / App Router).
- `@payloadcms/db-postgres` — adaptador PostgreSQL (misma línea de versión que `payload`).
- `@payloadcms/next` — montaje del panel `/admin` y del handler `api/[...slug]` dentro del grupo `(payload)`.
- `sharp` — resize de `media` (uploads preventivos).
- `tsx` — runner del seed (`src/seed/index.ts`).
- **NO se instala `@payloadcms/richtext-lexical`**: el contenido es 100% texto plano/estructurado; introducir Lexical cambiaría el render y violaría la no-regresión. Los `cuerpo: string[]` legales se modelan como `array` de `textarea`.

Todas las versiones de la familia `payload`/`@payloadcms/*` se fijan **idénticas y exactas** (sin `^`), verificadas estables con `npm view <pkg> version` antes de instalar.

**Base de datos:** PostgreSQL 16 (`postgres:16-alpine`) vía Docker. En desarrollo se levanta con `docker compose up postgres -d`; el adaptador usa `push: true` para iteración rápida. En producción se adopta `payload migrate` (migraciones versionadas en `src/migrations/`).

**Estrategia de tipos:** `src/payload-types.ts` (generado con `payload generate:types`) es la **fuente única de tipos** de la Fase 2. `src/content/*` se conserva **solo como fixtures de seed** (los `export const` alimentan `src/seed/`) y como fixture del error boundary cliente. Los bloques dejan de importar **valores** de `src/content` y reciben props tipadas con `payload-types`. Justificación: evita la doble fuente de verdad tipo-vs-tabla; digest y tipos generados son estructuralmente equivalentes (validado por `check:content`).

**Estrategia de revalidación:** ISR piso `export const revalidate = 300` en todas las rutas de `(frontend)` + on-demand por hook `afterChange`/`afterDelete` que llama `revalidatePath` según el `migration-map`. Solo se revalida al **publicar** (`status: 'published'`), nunca en draft.

**Draft/Published:** colecciones de contenido con `versions: { drafts: true }`; el frontend consulta siempre `where: { status: { equals: 'published' } }`.

**Comandos nuevos (`package.json`, no rompen los existentes):**
`generate:types` (`payload generate:types`), `seed` (`tsx src/seed/index.ts`), `payload` (`payload`), `test:e2e:cms` (Playwright del flujo CMS), y el flujo Docker `docker compose up`.

**Orden de migración (menor → mayor riesgo):** (A) layout + globals de home → (B) listados de home → (C) formularios/CTA de home + gracias → (D) catálogo `/vehiculos` + `[slug]` + related → (E) legales + not-found + sitemap/OG/metadata. Un solo grupo por prompt; gate por grupo = suite Fase 1 + `check:content` + screenshots vs `shots/`.

**Aislamiento `(frontend)` / `(payload)`:** el `layout.tsx` de `(frontend)` (fuente única de `<html>`/tema/fuentes) no envuelve `(payload)`; Payload trae su propio layout. Se verifica que ningún token del sitio se filtre al admin ni viceversa.

---

## 2. Tabla de la secuencia completa

| # | Nombre | Fase de la división | Elementos del CDD que cubre | Capacidad | Qué se podrá ver/probar |
|---|---|---|---|---|---|
| 01 | Instalación e integración base + `users` + `/admin` | 1. Instalación base | `payload.config.ts` mínimo, grupo `(payload)`, colección `users`, Postgres Docker, envs `DATABASE_URI`/`PAYLOAD_SECRET`/`PAYLOAD_ADMIN_*` | ALTO | Login en `/admin`; suite Fase 1 verde |
| 02 | Colecciones de catálogo: `vehiculos`, `marcas`, rangos, `media` | 2. Colecciones | `vehiculos`, `marcas`, `searchRangosAnio`, `searchRangosPrecio`, `media` | ESTÁNDAR | Colecciones visibles en admin con campos y validaciones |
| 03 | Colecciones de home + `leads` | 2. Colecciones | `features`, `steps`, `testimonials`, `faq`, `leads` | BÁSICO | Colecciones y campos condicionales de `leads` en admin |
| 04 | Globals de contenido (grupo 1) | 2. Globals | `site`, `nav`, `announcement`, `hero`, `legal`, `trustBar` | BÁSICO | Globals editables en admin |
| 05 | Globals de copy (grupo 2) + `payload-types` | 2. Globals | `sectionHeadings`, `formCopy`, `uiLabels`, `errorPages`; `payload-types.ts` | BÁSICO | Panel completo (11 colecciones + 10 globals); tipos generados |
| 06 | Seeds 1:1 idempotentes | 3. Seeds | `src/seed/`, 1 user + 9(+`trustBar`) globals + 42 registros; `seeds-map.json` | ESTÁNDAR | `npm run seed` puebla la base; `check:content` verde contra la base |
| 07 | Migración grupo A: layout + globals de home | 4. Migración | `(frontend)/layout.tsx`, `Hero`, `TrustBar`, `QuickSearch` (props) | ESTÁNDAR | Header/footer/hero desde Payload; screenshots sin diff |
| 08 | Migración grupo B: listados de home | 4. Migración | `FeaturedCatalog`, `HowItWorks`, `Differentiators`, `Testimonials`, `Faq` | ESTÁNDAR | Secciones de listado desde Payload; screenshots sin diff |
| 09 | Migración grupo C: CTA + formularios + gracias | 4. Migración | `ContactCta`, `ContactForm`, `TasacionForm`, `/gracias` | ESTÁNDAR | Copy de forms desde Payload; forms intactos |
| 10 | Migración grupo D: catálogo + detalle + related | 4. Migración | `/vehiculos`, `/vehiculos/[slug]`, `Related` | ESTÁNDAR | Catálogo/detalle desde Payload; filtros/orden intactos |
| 11 | Migración grupo E: legales + not-found + SEO | 4. Migración | `/privacidad`, `/terminos`, `not-found`, `sitemap`, `opengraph-image`, metadata | ESTÁNDAR | Rutas legales/SEO desde Payload; `error.tsx` fixture |
| 12 | Server Actions de leads → `payload.create` | 5. Server Actions | `submitContacto`, `submitTasacion`, retiro de `data/leads.jsonl` | ESTÁNDAR | Envío persiste en `leads`; honeypot/zod/redirect idénticos |
| 13 | Revalidación + draft/published | 6. Revalidación | hooks `afterChange`/`afterDelete`, `revalidatePath`, `revalidate=300` | ESTÁNDAR | Publicar en admin refleja en el sitio; draft oculto |
| 14 | Admin UX: roles, access, vista de leads + export CSV | 7. Admin (roles) | matriz `admin`/`editor` §1.12, agrupación sidebar, `defaultColumns`, export CSV | ALTO | Roles operativos; CSV de leads descarga |
| 15 | QA gate del CMS | 7. QA gate | E2E CMS + leads-admin + draft/published, axe, `check:tokens`, validadores | ALTO | Suite F1+F2 verde en Chromium |
| 16 | Docker y empaquetado | 8. Empaquetado | `Dockerfile` multi-stage non-root, `docker-compose.yml`, migraciones+seed, `.env.example` | ALTO | `docker compose up` desde clon limpio sirve todo |
| 17 | QA integral cross-engine contra Docker | 9. QA integral | DoD §10 punto por punto, 3 motores, Lighthouse budgets, screenshots | ALTO | Suite F1+F2 verde en 3 motores contra Docker prod |
| 18 | Cierre del producto: README final | 10. Cierre | README instalación/personalización/admin, resumen `CLAUDE.md` | ALTO | Producto terminado documentado |

---

## 3. Matriz de cobertura (CDD → prompt)

**Colecciones (11):** `users`→01 · `media`→02 · `vehiculos`→02 · `marcas`→02 · `searchRangosAnio`→02 · `searchRangosPrecio`→02 · `features`→03 · `steps`→03 · `testimonials`→03 · `faq`→03 · `leads`→03(def)/12(persistencia)/14(admin/CSV).

**Globals (10):** `site`→04 · `nav`→04 · `announcement`→04 · `hero`→04 · `legal`→04 · `trustBar`→04 · `sectionHeadings`→05 · `formCopy`→05 · `uiLabels`→05 · `errorPages`→05.

**Seeds (1 user + 9+trustBar globals + 42 registros):** todos→06 (`seeds-map.json` completo).

**Secciones/archivos a migrar (20):** `layout.tsx`→07 · `Hero`→07 · `QuickSearch`→07 · `TrustBar`→07 · `FeaturedCatalog`→08 · `HowItWorks`→08 · `Differentiators`→08 · `Testimonials`→08 · `Faq`→08 · `ContactCta`→09 · `ContactForm`→09 · `TasacionForm`→09 · `/gracias`→09 · `/vehiculos`→10 · `/vehiculos/[slug]`→10 · `Related`→10 · `/privacidad`→11 · `/terminos`→11 · `not-found`→11 · `sitemap`+`opengraph-image`+`generateMetadata`→11 · `error.tsx` (fixture)→11.

**Server Actions (2):** `submitContacto`→12 · `submitTasacion`→12.

**Variables de entorno (5+):** `DATABASE_URI`→01/16 · `PAYLOAD_SECRET`→01/16 · `PAYLOAD_ADMIN_EMAIL`→01/06/16 · `PAYLOAD_ADMIN_PASSWORD`→01/06/16 · `NEXT_PUBLIC_SERVER_URL`→11/16 · retiro de `LEADS_FILE`→12/16.

**Puntos del DoD §10:** docker up→16/17 · check:content render Payload→06/10/15 · admin roles+CSV→14 · leads persistencia→12 · draft→published→13 · validadores orquestador→cada paso/15 · 3 motores contra Docker→17 · Lighthouse budgets→17 · sin secretos NEXT_PUBLIC_→cada paso/16 · screenshots vs shots→07-11/17 · README final→18.

**Revalidación / draft-published:** hooks + `revalidatePath` + `revalidate=300`→13.

Ningún elemento del CDD queda sin prompt asignado.

---

## 4. Los prompts completos

```text
Prompt 01/18 — Instalación e integración base de Payload + colección `users` + `/admin`  [CAPACIDAD: ALTO]

CONTEXTO
El frontend de Fase 1 está completo y aprobado. Existen vacíos los grupos `src/app/(payload)/` y `src/collections/`. Vas a instalar Payload 3.x nativo en este mismo proyecto Next 16, levantar PostgreSQL por Docker, crear la config mínima con la única colección `users` (auth), y verificar login en `/admin`. El frontend NO cambia en este paso.
Leé `CLAUDE.md` y `ARQUITECTURA.md` completos antes de tocar nada; `CDD.md` es referencia local. Corré `graphify query "src/content consumers"` y `graphify explain` para ubicar cómo se importa el contenido hoy (aún NO lo migres). Skill del paso: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (innegociable, el orquestador lo verifica con grep al terminar): Payload nativo en `src/app/(payload)` con `src/payload.config.ts` y colecciones en `src/collections/`; lectura de datos SOLO con la API local (`const payload = await getPayload({ config })` + `find`/`findGlobal`) dentro de componentes servidor — JAMÁS `fetch()` HTTP al propio servidor ni rutas `/api` propias; mutaciones SOLO por Server Actions; `'use client'` solo en hojas; `DATABASE_URI`/`PAYLOAD_SECRET` SIN `NEXT_PUBLIC_`; aislamiento total entre `(frontend)` y `(payload)`; ni una clase de Tailwind con valor arbitrario o hex; sin CSS custom nuevo; `dangerouslySetInnerHTML` solo sanitizado. Una violación invalida el paso.

NO-REGRESIÓN DE LA UI APROBADA (innegociable): prohibido rediseñar, re-estilizar, reordenar, "mejorar" textos, o cambiar shapes de props/datos del frontend. La suite de Fase 1 y `shots/` son el detector de regresiones.

PRECONDICIÓN (ejecutar y exigir verde antes de empezar)
1. `npm run lint` → 0 errores.
2. `npm run typecheck` → 0 errores.
3. `npm run test:e2e:smoke` → pasa (smoke Fase 1).
Si algo falla, PARÁ y reportá; no sigas.

OBJETIVO
Payload instalado y sirviendo `/admin`; colección `users` (auth, campos `name` y `role` admin/editor); Postgres corriendo por Docker; login funcional con credenciales de entorno. Cubre: colección `users`; envs `DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_ADMIN_EMAIL`, `PAYLOAD_ADMIN_PASSWORD`.

PLAN DE ARCHIVOS Y CÓDIGO DE REFERENCIA
Archivos permitidos (lista blanca): `package.json`, `.env.example`, `.env`, `next.config.*`, `tsconfig.json`, `src/payload.config.ts`, `src/collections/Users.ts`, `src/app/(payload)/layout.tsx`, `src/app/(payload)/admin/[[...segments]]/page.tsx`, `src/app/(payload)/api/[...slug]/route.ts`, `docker-compose.yml` (solo servicio postgres por ahora), `CLAUDE.md`.

1) Verificá versiones estables y fijalas exactas (sin `^`):
   `npm view payload version` · `npm view @payloadcms/db-postgres version` · `npm view @payloadcms/next version` · `npm view sharp version` · `npm view tsx version`
   Instalá esas versiones EXACTAS. NO instales `@payloadcms/richtext-lexical`.

2) `docker-compose.yml` — servicio postgres (solo esto ahora):
   servicio `postgres`: `image: postgres:16-alpine`, `environment: POSTGRES_USER=vertice POSTGRES_PASSWORD=vertice POSTGRES_DB=vertice`, `ports: "5432:5432"`, volumen `pgdata:/var/lib/postgresql/data`, `healthcheck: test ["CMD-SHELL","pg_isready -U vertice"] interval 5s timeout 5s retries 10`.
   Levantalo: `docker compose up postgres -d`.

3) `.env.example` (y copiá a `.env`) — SIN `NEXT_PUBLIC_` en secretos:
   DATABASE_URI=postgres://vertice:vertice@localhost:5432/vertice
   PAYLOAD_SECRET=change-me-32-chars-min-secret
   PAYLOAD_ADMIN_EMAIL=admin@verticeautomotores.com
   PAYLOAD_ADMIN_PASSWORD=ChangeMe123!

4) `src/collections/Users.ts` (auth; labels y admin en español):
   import type { CollectionConfig } from 'payload'
   export const Users: CollectionConfig = {
     slug: 'users',
     auth: true,
     labels: { singular: 'Usuario', plural: 'Usuarios' },
     admin: { group: 'Sistema', useAsTitle: 'name' },
     access: {
       read: ({ req }) => Boolean(req.user),
       create: ({ req }) => req.user?.role === 'admin',
       update: ({ req, id }) => req.user?.role === 'admin' || req.user?.id === id,
       delete: ({ req }) => req.user?.role === 'admin',
     },
     fields: [
       { name: 'name', type: 'text', required: true, label: 'Nombre' },
       { name: 'role', type: 'select', required: true, defaultValue: 'editor',
         options: [{ label: 'Administrador', value: 'admin' }, { label: 'Editor', value: 'editor' }],
         label: 'Rol' },
     ],
   }

5) `src/payload.config.ts` mínimo:
   import path from 'path'; import { fileURLToPath } from 'url'
   import { buildConfig } from 'payload'
   import { postgresAdapter } from '@payloadcms/db-postgres'
   import sharp from 'sharp'
   import { Users } from './collections/Users'
   const dirname = path.dirname(fileURLToPath(import.meta.url))
   export default buildConfig({
     admin: { user: 'users', meta: { titleSuffix: '— Vértice Automotores' } },
     collections: [Users],
     globals: [],
     db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI }, push: true }),
     secret: process.env.PAYLOAD_SECRET || '',
     sharp,
     i18n: { supportedLanguages: {}, fallbackLanguage: 'es' }, // ajustar al import real de locale 'es' de @payloadcms/translations
     typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
   })

6) `next.config.*`: envolvé la config existente con `withPayload(...)` de `@payloadcms/next/withPayload`. NO alteres ninguna otra opción del config de Fase 1.

7) Grupo `(payload)`: generá los archivos del admin y del handler siguiendo la doc oficial de Payload 3 para App Router (`(payload)/layout.tsx`, `(payload)/admin/[[...segments]]/page.tsx` y `not-found.tsx` si aplica, `(payload)/api/[...slug]/route.ts`, más `custom.scss` propio de Payload si el generador lo requiere). Verificá que este layout NO importe el layout de `(frontend)` ni sus fuentes/tokens: aislamiento total.

8) `tsconfig.json`: agregá el path alias `@payload-config` → `./src/payload.config.ts` si la doc de tu versión lo pide.

INSTRUCCIONES PASO A PASO
1. Fijá versiones e instalá (paso 1). 2. Escribí docker-compose (postgres) y levantalo. 3. Escribí `.env.example`/`.env`. 4. Creá `Users.ts`, `payload.config.ts`, envolvé `next.config`. 5. Montá el grupo `(payload)`. 6. Corré `npx payload generate:types` para validar que la config compila. 7. `npm run dev`, abrí `/admin`, creá el primer usuario admin con las credenciales de `.env`; verificá login. 8. Actualizá `CLAUDE.md`. 9. Commit.

QUÉ NO HACER
- No toques ningún archivo de `(frontend)`, ni componentes, ni textos, ni estilos, ni `src/content/*`.
- No crees otras colecciones ni globals (van en 02–05).
- No uses `fetch('/api/...')` interno ni crees rutas `/api` propias fuera del handler de Payload.
- No pongas `NEXT_PUBLIC_` en `DATABASE_URI`/`PAYLOAD_SECRET`/credenciales.
- No instales Lexical. No agregues valores arbitrarios/hex de Tailwind ni CSS custom.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `docker compose ps` muestra postgres `healthy`.
- `npx payload generate:types` termina sin error y crea/actualiza `src/payload-types.ts`.
- `npm run typecheck` → 0. `npm run lint` → 0.
- `/admin` carga y permite login con las credenciales de `.env` (verificalo en `next dev`).
- `npm run test:e2e:smoke` → sigue verde (frontend intacto).
- `CLAUDE.md` actualizado con el paso; commit hecho.

RUNBOOK (síntoma → causa → fix)
- `ECONNREFUSED :5432` → Postgres no levantado → `docker compose up postgres -d` y esperá `healthy`.
- `PAYLOAD_SECRET` vacío/short → falta en `.env` → completá ≥32 chars.
- `/admin` 404 → grupo `(payload)` mal generado → regenerá los archivos del handler según la doc de tu versión exacta.
- Tokens del sitio filtrados al admin → el `(payload)/layout` importa algo de `(frontend)` → aislá.
Anti-thrashing: máx 3 intentos por síntoma; si no sale, registrá `PENDIENTE CRÍTICO` en `CLAUDE.md` con el error literal y parás.

AUTOVALIDACIÓN Y CIERRE
Corré typecheck + lint + smoke Fase 1 (todos verdes). Verificá login `/admin`. `graphify . --update --code-only`. Actualizá `CLAUDE.md` (§Estado, §Decisiones: versiones fijadas). Commit exacto: `Step 022: 022-payload-install-base-users-admin`. Reporte breve y honesto (qué quedó, qué no).
```

```text
Prompt 02/18 — Colecciones de catálogo: `vehiculos`, `marcas`, rangos, `media`  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Payload ya sirve `/admin` con `users`. Vas a crear las colecciones del catálogo (con relaciones y draft/published donde aplica) y `media` (upload preventivo, no conectado a ningún render). Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. `graphify query "vehiculos marcas usage"` para ver consumidores actuales (no los toques). Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (el orquestador lo verifica): getPayload local, cero `fetch('/api')`, mutación solo por Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento `(frontend)`/`(payload)`. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI, textos, estilos ni shapes de props del frontend.

PRECONDICIÓN: `npm run lint` 0 · `npm run typecheck` 0 · `npm run test:e2e:smoke` verde · `docker compose up postgres -d` (healthy).

OBJETIVO
Crear `Vehiculos`, `Marcas`, `SearchRangosAnio`, `SearchRangosPrecio`, `Media` y registrarlas en `payload.config.ts`. Todo label/admin.description en español. Convención transversal: colecciones de contenido repetible llevan `order` (number, admin.step 1) y, donde el CDD lo indica, `status` (select draft/published, defaultValue 'published') con `versions:{drafts:true}`. Access `read`: público (published donde hay drafts); `create/update/delete`: autenticado.

PLAN DE ARCHIVOS (lista blanca)
`src/collections/Vehiculos.ts`, `src/collections/Marcas.ts`, `src/collections/SearchRangosAnio.ts`, `src/collections/SearchRangosPrecio.ts`, `src/collections/Media.ts`, `src/payload.config.ts`, `CLAUDE.md`.

DEFINICIONES INLINE COMPLETAS (traducí todos los labels al español; helpers de access reutilizables `readPublished`/`authenticated`):

Media (upload):
  slug 'media', upload: { mimeTypes: ['image/jpeg','image/png','image/webp'], filesize máx 4MB }, admin.group 'Sistema',
  access: { read: () => true, create: authenticated, update: authenticated, delete: admin },
  fields: [{ name:'alt', type:'text', required:true, label:'Texto alternativo' }]

Marcas:
  slug 'marcas', admin.group 'Catálogo', admin.useAsTitle 'nombre',
  access { read: ()=>true, create/update: authenticated, delete: admin },
  fields: codigo(text,required,unique,admin.readOnly tras crear,desc "Código de negocio"), nombre(text,required), logoSeed(text,required,desc "Seed del logo por código"), order(number,admin.step 1)

Vehiculos (versions.drafts):
  slug 'vehiculos', admin.group 'Catálogo', admin.useAsTitle 'modelo',
  admin.defaultColumns ['modelo','marca','anio','precio','estado','destacado','status'],
  versions: { drafts: true },
  access: { read: readPublished, create/update: authenticated, delete: admin },
  fields:
    codigo(text,required,unique,admin.readOnly después de crear, desc "ID de negocio p.ej. v-001"),
    slug(text,required,unique,index, desc "Clave natural para rutas/seed"),
    marca(relationship,relationTo:'marcas',required),
    modelo(text,required),
    anio(number,required,min:1990,max:2100),
    precio(number,required,min:0),
    kilometraje(number,required,min:0),
    transmision(select,required,options:['manual','automatica']),
    estado(select,required,defaultValue:'disponible',options:['disponible','reservado','vendido']),
    combustible(select,required,options:['nafta','diesel','hibrido','electrico']),
    descripcion(textarea,required),
    galeria(array,required,minRows:1,fields:[ seed(text,required), carroceria(select,required,options:['sedan','suv','hatchback','pickup','coupe']), color(text,required,validate hex /^#[0-9A-Fa-f]{6}$/, desc "Color de la unidad — dato de contenido, no token de UI"), alt(text,required) ]),
    destacado(checkbox,required,defaultValue:false),
    fechaPublicado(date,required,admin.date.displayFormat 'dd/MM/yyyy'),
    order(number,admin.step 1)
  Añadí un campo `status` solo si tu versión NO lo inyecta automáticamente con `versions.drafts`. En Payload 3 con drafts el `_status` es interno; para consultar published usá `where:{ _status:{ equals:'published' } }`. Documentá en CLAUDE.md §Decisiones qué mecanismo usa tu versión (campo `status` explícito vs `_status` interno) — es la clave de todas las consultas del frontend.

SearchRangosAnio:
  slug 'searchRangosAnio', admin.group 'Catálogo', admin.useAsTitle 'label',
  access { read: ()=>true, create/update: authenticated, delete: admin },
  fields: value(text,required,unique,admin.readOnly, desc "Mapea a filterVehiculos — no editar"), label(text,required), anioMin(number), anioMax(number), order(number,admin.step 1)

SearchRangosPrecio:
  igual estructura con precioMin/precioMax en lugar de anioMin/anioMax.

Registrá las 5 en `payload.config.ts` `collections: [Users, Media, Leads?(aún no), Vehiculos, Marcas, SearchRangosAnio, SearchRangosPrecio]` — respetá el orden final del CDD; `Leads` entra en el Prompt 03.

INSTRUCCIONES
1. Creá los 5 archivos con helpers de access compartidos (podés ponerlos en `src/collections/access.ts` — agregalo a la lista blanca si lo hacés). 2. Registrá en config. 3. `npx payload generate:types`. 4. `npm run dev`, verificá que las 5 colecciones aparecen en el admin con sus campos, validaciones y grupos. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres ningún componente ni ruta; no toques `src/content/*` ni la UI.
- No siembres datos (va en 06). No conectes `media` a ningún render.
- Nada de `fetch('/api')`, ni `NEXT_PUBLIC_` en secretos, ni Tailwind arbitrario/hex, ni CSS custom.

CRITERIO DE ACEPTACIÓN
- `npx payload generate:types` OK; `npm run typecheck` 0; `npm run lint` 0.
- En `/admin` las 5 colecciones existen con los campos exactos y el grupo correcto; crear un vehículo de prueba exige `marca` (relación) y respeta las validaciones (hex color, anio min/max).
- `npm run test:e2e:smoke` verde. `CLAUDE.md` actualizado; commit.

RUNBOOK
- "relationTo 'marcas' not found" → orden de registro/typo → registrá `Marcas` y revisá slug.
- push de esquema falla → tabla previa inconsistente → en dev podés `docker compose down -v && up -d` (borra datos de prueba) y regenerar.
- validate hex no aplica → firma de `validate` distinta en tu versión → ajustá a la firma `(val) => regex.test(val) || 'mensaje'`.
Anti-thrashing: máx 3 intentos; luego `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke verdes; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 023: 023-colecciones-catalogo-vehiculos-marcas-rangos-media`. Reporte honesto.
```

```text
Prompt 03/18 — Colecciones de home + `leads`  [CAPACIDAD: BÁSICO]

CONTEXTO
Faltan las colecciones repetibles de home y la de `leads`. Las creás mecánicamente desde la spec inline. Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado por el orquestador): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento de grupos. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props del frontend.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear `Features`, `Steps`, `Testimonials`, `Faq` (repetibles con `order`; drafts donde el CDD lo marca) y `Leads` (persistencia de formularios, campos condicionales, access restringido). Registrar en config. Labels/admin en español.

DEFINICIONES INLINE
Features (versions.drafts): slug 'features', admin.group 'Home', useAsTitle 'titulo', access read=published/write=auth/delete=admin. fields: codigo(text,required), icono(text,required,desc "Nombre exacto del icono de lucide-react, p.ej. RefreshCw"), titulo(text,required), texto(textarea,required), order(number,step1).
Steps (sin drafts): slug 'steps', admin.group 'Home', useAsTitle 'titulo', access read=public/write=auth/delete=admin. fields: numero(number,required), icono(text,required,desc lucide), titulo(text,required), texto(textarea,required), order(number,step1).
Testimonials (versions.drafts): slug 'testimonials', admin.group 'Home', useAsTitle 'nombre', admin.defaultColumns ['nombre','ubicacion','rating'], access read=published/write=auth/delete=admin. fields: codigo(text,required), nombre(text,required), ubicacion(text,required), texto(textarea,required), avatarSeed(text,required), rating(number,required,min:1,max:5), order(number,step1).
Faq (versions.drafts): slug 'faq', admin.group 'Home', useAsTitle 'pregunta', access read=published/write=auth/delete=admin. fields: codigo(text,required), pregunta(text,required), respuesta(textarea,required), order(number,step1).

Leads (timestamps:true, NUNCA público):
  slug 'leads', admin.group 'Contactos', useAsTitle 'nombre',
  admin.defaultColumns ['formType','nombre','telefono','status','createdAt'],
  timestamps: true,
  access: { read: authenticated, create: authenticated, update: authenticated, delete: admin },
    // create público NO se expone en REST; la Server Action usará overrideAccess:true (Prompt 12).
  fields:
    formType(select,required,options:['contacto','tasacion']),
    nombre(text,required), telefono(text,required),
    email(text), mensaje(textarea, admin.condition (data)=>data.formType==='contacto'),
    vehiculoInteres(text, admin.condition contacto),
    marcaAuto(text, admin.condition (data)=>data.formType==='tasacion'),
    modeloAuto(text, admin.condition tasacion),
    anioAuto(number, admin.condition tasacion),
    kmAuto(number, admin.condition tasacion),
    privacidad(checkbox,required),
    userAgent(text, admin.readOnly),
    status(select,required,defaultValue:'nuevo',options:['nuevo','contactado','descartado'])
  createdAt lo provee timestamps:true (no declares campo manual).

Registrá en config el orden final del CDD:
collections: [Users, Media, Leads, Vehiculos, Marcas, Features, Steps, Testimonials, Faq, SearchRangosAnio, SearchRangosPrecio].

INSTRUCCIONES
1. Creá los 5 archivos. 2. Registrá en config con el orden exacto. 3. `npx payload generate:types`. 4. `npm run dev`: verificá campos condicionales de `leads` (los de tasación solo aparecen con formType=tasacion) y que `leads` NO tiene read público. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres. No expongas `leads` en read público.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; typecheck 0; lint 0.
- Las 5 colecciones en admin; condicionales de `leads` funcionan; `leads` inaccesible sin auth (probá GET a su REST sin sesión → 403/forbidden).
- smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- condition no oculta campos → firma `admin.condition` distinta → usá `(data, siblingData) => ...`.
- `leads` visible sin login → access read mal → `read: ({req}) => Boolean(req.user)`.
- rating acepta 0/6 → falta min/max → agregalos.
Anti-thrashing: máx 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 024: 024-colecciones-home-y-leads`. Reporte honesto.
```

```text
Prompt 04/18 — Globals de contenido (grupo 1): site, nav, announcement, hero, legal, trustBar  [CAPACIDAD: BÁSICO]

CONTEXTO
Colecciones listas. Ahora los 6 primeros globals (incluye `trustBar` ← `src/content/stats.ts`). Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear globals `Site`, `Nav`, `Announcement`, `Hero`, `Legal`, `TrustBar` en `src/collections/globals/`. Access read=public, write=authenticated. admin.group 'Textos del sitio'. Labels/descripciones en español.

DEFINICIONES INLINE (campos con tipo Payload exacto; todos required salvo indicación):
Site (`globals/Site.ts`): nombre(text), claim(text), whatsappNumero(text, validate /^\d{8,15}$/, desc "Solo dígitos con código país"), whatsappMensajeBase(textarea, desc "Usa {modelo} y {id}"), email(text, validate email), telefono(text), direccion(text), horarios(text), redes(array NO required, fields nombre(text)/url(text)), seo(group, required, fields: ogClaim, metaHomeTitulo, metaHomeDescripcion(textarea), metaCatalogoTitulo, metaCatalogoDescripcion(textarea), metaDetalleTitulo(text, desc "Patrón con {modelo} {anio}"), metaDetalleDescripcion(textarea, desc "Patrón con {modelo} {anio} {km} {transmision}"), metaGraciasTitulo, metaGraciasDescripcion, metaPrivacidadTitulo, metaTerminosTitulo — todos text salvo los marcados textarea).
Nav (`globals/Nav.ts`): items(array required, fields label(text)/href(text)), legales(array required, fields label/href), ctaWhatsapp(text).
Announcement (`globals/Announcement.ts`): activo(checkbox,required,defaultValue:true,desc "Mostrar la barra de anuncio"), texto(text,required).
Hero (`globals/Hero.ts`): badge(text), headline(text), subheadline(textarea), ctaPrimario(text), ctaSecundario(text), vehiculoDestacado(relationship,relationTo:'vehiculos',required), quickSearch(group,required, fields: marca(text), anio(text), precio(text), boton(text), marcaPlaceholder(text), anioPlaceholder(text), precioPlaceholder(text)).
Legal (`globals/Legal.ts`): actualizadoLabel(text), privacidad(group,required, fields: titulo(text), actualizado(text, desc "Fecha ISO renderizada literal, p.ej. 2026-06-01"), cuerpo(array required, fields parrafo(textarea))), terminos(group,required, misma estructura).
TrustBar (`globals/TrustBar.ts`): items(array,required, fields: valor(number,required), sufijo(text, NO required), etiqueta(text,required)).

Registrá en `payload.config.ts` `globals: [Site, Nav, Announcement, Hero, Legal, TrustBar]` (los otros 4 entran en 05).

INSTRUCCIONES
1. Creá los 6 archivos en `src/collections/globals/`. 2. Registralos en config. 3. `npx payload generate:types`. 4. `npm run dev`: verificá los 6 globals en el grupo "Textos del sitio", con sus grupos/arrays. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres.
- `metaDetalleTitulo`/`metaDetalleDescripcion` son STRING con tokens ({modelo},{anio},{km},{transmision}) — NO funciones; la interpolación queda para el RSC (Prompt 11).
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; typecheck 0; lint 0.
- Los 6 globals en admin con estructura exacta (group seo, arrays redes/items/cuerpo, relación vehiculoDestacado). smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- validate email/regex rompe build → firma incorrecta → `(val)=>/regex/.test(val)||'msg'`.
- group seo no requerido correctamente → poné `required:true` en el group.
- relación vehiculoDestacado vacía impide guardar → esperado (required); se completará al sembrar (06).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 025: 025-globals-contenido-site-nav-hero-legal-trustbar`. Reporte honesto.
```

```text
Prompt 05/18 — Globals de copy (grupo 2): sectionHeadings, formCopy, uiLabels, errorPages + payload-types  [CAPACIDAD: BÁSICO]

CONTEXTO
Cierre de definiciones: los 4 globals de copy suelto. Con esto el panel queda con 11 colecciones + 10 globals. Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear globals `SectionHeadings`, `FormCopy`, `UiLabels`, `ErrorPages`. Access read=public, write=authenticated. admin.group 'Textos del sitio'. Todos los campos required salvo indicación.

DEFINICIONES INLINE
SectionHeadings (`globals/SectionHeadings.ts`) — todos text salvo marcados: featuresTitulo, stepsTitulo, testimonialsTitulo, faqTitulo, catalogoDestacadoTitulo, catalogoDestacadoLink, catalogoDestacadoVacio(textarea), catalogoTitulo, relacionadosTitulo, contactoCtaTitulo, contactoCtaSubtitulo(textarea), contactoCtaAlternativa, tasacionTitulo, tasacionSubtitulo(textarea).
FormCopy (`globals/FormCopy.ts`) — todos text salvo graciasTexto(textarea): frmLabelNombre, frmLabelTelefono, frmLabelEmail, frmLabelMensaje, frmLabelPrivacidad, frmBotonContacto, frmPhNombre, frmPhTelefono, frmPhEmail, frmErrNombre, frmErrTelefono, frmErrEmail, frmErrRequerido, frmErrPrivacidad, frmErrAnio, frmErrKm, frmErrorBanner, frmBotonEnviando, frmTriggerTasacion, frmLabelMarcaAuto, frmPhMarcaAuto, frmLabelModeloAuto, frmPhModeloAuto, frmLabelAnioAuto, frmPhAnioAuto, frmLabelKmAuto, frmPhKmAuto, frmBotonTasacion, graciasTitulo, graciasTexto(textarea), graciasCta.
UiLabels (`globals/UiLabels.ts`): catalogoContador(text, desc "Token {n}"), catalogoOrdenLabel(text), catalogoFiltroVacio(textarea), catalogoLimpiarFiltros(text), catalogoChipTodos(text), catalogoChipDisponibles(text), filtroLabels(group: marca/estado/transmision text), estadoLabels(group: disponible/reservado/vendido text), transmisionLabels(group: automatica/manual text), specLabelMarca(text), specLabelAnio(text), specLabelKilometraje(text), specLabelTransmision(text), detalleCtaWhatsapp(text), detalleCtaVendido(text), ordenOpciones(array required, fields: value(text,required,admin.readOnly, desc "Mapea a filterVehiculos — no editar"), label(text,required)).
ErrorPages (`globals/ErrorPages.ts`): notFoundTitulo(text), notFoundTexto(textarea), errorBoundaryTexto(textarea, desc "Editable solo por despliegue — pantalla de error del cliente"), volverAlInicio(text).

Registrá en config el orden final:
globals: [Site, Nav, Announcement, Hero, Legal, TrustBar, SectionHeadings, FormCopy, UiLabels, ErrorPages].

INSTRUCCIONES
1. Creá los 4 archivos. 2. Registrá los 10 globals en config con ese orden. 3. `npx payload generate:types` → confirmá que `src/payload-types.ts` incluye todas las colecciones y globals. 4. `npm run dev`: los 10 globals visibles. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres.
- `catalogoContador` y metas mantienen tokens ({n},{modelo}…): NO resolver acá.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; `src/payload-types.ts` con 11 colecciones + 10 globals; typecheck 0; lint 0.
- Panel completo en `/admin` (grupos Catálogo/Home/Textos del sitio/Contactos/Sistema). smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- ordenOpciones.value editable → falta admin.readOnly → agregalo.
- payload-types desactualizado → re-corré generate:types tras registrar.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 026: 026-globals-copy-y-payload-types`. Reporte honesto.
```

```text
Prompt 06/18 — Seeds 1:1 idempotentes desde src/content  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
El esquema está completo (11 colecciones + 10 globals) pero la base está vacía. Vas a escribir `src/seed/index.ts` (comando `npm run seed`) que compila los `export const` de `src/content/*` (que se conservan como fixtures) a la base, byte a byte. Sin migrar frontend todavía.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§3 y `seeds-map.json`) referencia. `graphify query "src/content exports shapes"` para confirmar los nombres reales de cada export. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local (el seed usa la Local API `getPayload({config})`), cero `fetch('/api')`, secretos sin `NEXT_PUBLIC_`, sin CSS/UI. El seed NO es UI. Una violación invalida el paso.
NO-REGRESIÓN: los seeds reproducen el contenido actual EXACTO. Prohibido "mejorar" un texto o perder un carácter.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · `npm run generate:types` OK.

REGLA DE DESEMPATE: el CDD manda; el CÓDIGO REAL desempata. Si un export de `src/content` difiere del CDD (un nombre de campo, una key), adaptate al código real, registrá la divergencia en `CLAUDE.md §Decisiones`, y NUNCA cambies el frontend para que calce con el CDD.

OBJETIVO
`npm run seed` inserta: 1 admin user + 9 globals de contenido + `trustBar` + 42 registros (12 vehiculos, 8 marcas, 4 features, 3 steps, 3 testimonials, 5 faq, 4 rangos año, 3 rangos precio). 0 leads. Idempotente (upsert por clave natural).

ORDEN DE INSERCIÓN (dependencias primero)
1. users (admin, por PAYLOAD_ADMIN_EMAIL/PASSWORD; si existe el email, no recrear).
2. globals independientes: site, nav, announcement, legal, trustBar, sectionHeadings, formCopy, uiLabels, errorPages (updateGlobal = upsert por naturaleza).
3. marcas (8) — antes que vehiculos.
4. vehiculos (12) — resuelve `marca` por `marcas.codigo`.
5. global hero — DESPUÉS de vehiculos (relación vehiculoDestacado → slug 'toyota-corolla-2021').
6. features(4), steps(3), testimonials(3), faq(5), searchRangosAnio(4), searchRangosPrecio(3).
7. leads: NUNCA se siembra.

ESQUELETO DE REFERENCIA (`src/seed/index.ts`)
  import 'dotenv/config'
  import { getPayload } from 'payload'
  import config from '../payload.config'
  import { site, /* metas SEO */ } from '../content/site'
  import { nav } from '../content/nav'
  import { announcement } from '../content/announcement'
  import { legal, legalActualizadoLabel } from '../content/legal'
  import { stats } from '../content/stats'
  import { hero, quickSearchLabels, quickSearchAnioRangos, quickSearchPrecioRangos } from '../content/hero'
  import { marcas } from '../content/marcas'
  import { vehiculos } from '../content/vehiculos'
  import { features } from '../content/features'
  import { steps } from '../content/steps'
  import { testimonials } from '../content/testimonials'
  import { faq } from '../content/faq'
  // + los frm*/gracias* y catalogo*/spec*/labels de content/leads y content/vehiculos
  // Ajustá cada import al NOMBRE REAL del export (verificado con graphify). Si difiere del CDD, registrá en CLAUDE.md.

  const run = async () => {
    const payload = await getPayload({ config })
    const fresh = process.argv.includes('--fresh')

    // helper upsert por colección/clave natural
    async function upsert(collection, key, keyValue, data) {
      const existing = await payload.find({ collection, where: { [key]: { equals: keyValue } }, limit: 1, overrideAccess: true })
      if (existing.docs[0]) {
        await payload.update({ collection, id: existing.docs[0].id, data, overrideAccess: true })
        return existing.docs[0].id
      }
      const created = await payload.create({ collection, data, overrideAccess: true })
      return created.id
    }

    // 1) admin user (idempotente por email)
    const adminEmail = process.env.PAYLOAD_ADMIN_EMAIL!
    const users = await payload.find({ collection: 'users', where: { email: { equals: adminEmail } }, limit: 1, overrideAccess: true })
    if (!users.docs[0]) {
      await payload.create({ collection: 'users', overrideAccess: true,
        data: { email: adminEmail, password: process.env.PAYLOAD_ADMIN_PASSWORD!, name: 'Administrador', role: 'admin' } })
    }

    // 2) globals: mapear cada export a los campos del global 1:1
    await payload.updateGlobal({ slug: 'site', overrideAccess: true, data: { ...mapSite(site), seo: { ogClaim, metaHomeTitulo, /* … con tokens literales para metaDetalle* */ } } })
    await payload.updateGlobal({ slug: 'nav', overrideAccess: true, data: nav })
    await payload.updateGlobal({ slug: 'announcement', overrideAccess: true, data: announcement })
    await payload.updateGlobal({ slug: 'legal', overrideAccess: true, data: mapLegal(legal, legalActualizadoLabel) }) // cuerpo: string[] -> [{parrafo}]
    await payload.updateGlobal({ slug: 'trustBar', overrideAccess: true, data: { items: stats.items } })
    await payload.updateGlobal({ slug: 'sectionHeadings', overrideAccess: true, data: mapHeadings(/* de features/steps/testimonials/faq/vehiculos/leads */) })
    await payload.updateGlobal({ slug: 'formCopy', overrideAccess: true, data: mapFormCopy(/* frm*/gracias* de content/leads */) })
    await payload.updateGlobal({ slug: 'uiLabels', overrideAccess: true, data: mapUiLabels(/* de content/vehiculos: labels/enums/orden */) })
    await payload.updateGlobal({ slug: 'errorPages', overrideAccess: true, data: mapErrorPages(/* de content/errors */) })

    // 3) marcas (upsert por codigo)
    const marcaIdByCodigo: Record<string,string> = {}
    for (const [i, m] of marcas.entries()) marcaIdByCodigo[m.codigo ?? m.id] = await upsert('marcas','codigo', m.codigo ?? m.id, { codigo: m.codigo ?? m.id, nombre: m.nombre, logoSeed: m.logoSeed, order: i })

    // 4) vehiculos (upsert por slug; marca -> relación por codigo)
    for (const [i, v] of vehiculos.entries()) {
      await upsert('vehiculos','slug', v.slug, {
        codigo: v.id ?? v.codigo, slug: v.slug, marca: marcaIdByCodigo[v.marca],
        modelo: v.modelo, anio: v.anio, precio: v.precio, kilometraje: v.kilometraje,
        transmision: v.transmision, estado: v.estado, combustible: v.combustible,
        descripcion: v.descripcion, galeria: v.galeria, destacado: v.destacado,
        fechaPublicado: v.fechaPublicado, order: i, _status: 'published',
      })
    }

    // 5) hero (después de vehiculos): resolver vehiculoDestacado por slug
    const heroSlug = hero.vehiculoDestacadoSlug ?? 'toyota-corolla-2021'
    const heroVeh = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: heroSlug } }, limit:1, overrideAccess:true })
    await payload.updateGlobal({ slug:'hero', overrideAccess:true, data: { ...mapHero(hero, quickSearchLabels), vehiculoDestacado: heroVeh.docs[0].id } })

    // 6) features/steps/testimonials/faq/rangos (upsert por clave natural, con order = índice y _status:'published' donde haya drafts)
    for (const [i,f] of features.entries()) await upsert('features','codigo', f.id ?? f.codigo, { codigo: f.id ?? f.codigo, icono: f.icono, titulo: f.titulo, texto: f.texto, order: i, _status:'published' })
    for (const [i,s] of steps.items.entries()) await upsert('steps','numero', s.numero, { numero: s.numero, icono: s.icono, titulo: s.titulo, texto: s.texto, order: i })
    for (const [i,t] of testimonials.entries()) await upsert('testimonials','codigo', t.id ?? t.codigo, { codigo: t.id ?? t.codigo, nombre: t.nombre, ubicacion: t.ubicacion, texto: t.texto, avatarSeed: t.avatarSeed, rating: t.rating, order: i, _status:'published' })
    for (const [i,q] of faq.entries()) await upsert('faq','codigo', q.id ?? q.codigo, { codigo: q.id ?? q.codigo, pregunta: q.pregunta, respuesta: q.respuesta, order: i, _status:'published' })
    for (const [i,r] of quickSearchAnioRangos.entries()) await upsert('searchRangosAnio','value', r.value, { value: r.value, label: r.label, anioMin: r.anioMin, anioMax: r.anioMax, order: i })
    for (const [i,r] of quickSearchPrecioRangos.entries()) await upsert('searchRangosPrecio','value', r.value, { value: r.value, label: r.label, precioMin: r.precioMin, precioMax: r.precioMax, order: i })

    process.exit(0)
  }
  run().catch((e)=>{ console.error(e); process.exit(1) })

  // NOTA `--fresh`: si `fresh`, borrá antes las tablas de CONTENIDO (no users/leads) con payload.delete por colección, luego sembrá.
  // Los `map*` copian valor a valor SIN transformar texto. Para _status: si tu versión usa campo `status` explícito, usá status:'published'.

Agregá scripts a package.json: "generate:types":"payload generate:types", "seed":"tsx src/seed/index.ts", "payload":"payload".

INSTRUCCIONES
1. Confirmá con graphify los nombres reales de cada export y el shape de `stats.items`, `steps.items`, `hero.vehiculoDestacadoSlug`, claves `id` vs `codigo`. 2. Escribí `src/seed/index.ts` con los `map*` 1:1. 3. Agregá scripts. 4. `docker compose up postgres -d`; `npm run seed`. 5. Verificá por consulta: `payload.find` de counts (12/8/4/3/3/5/4/3) y globals no vacíos. 6. Corré `npm run check:content` RE-APUNTADO al render servido por Payload (ver criterio). 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No edites `src/content/*` (son fixtures) ni la UI ni los shapes. No siembres leads.
- No transformes textos: copia literal. No inventes campos.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `npm run seed` termina 0; re-ejecutarlo NO duplica (counts idénticos: 12/8/4/3/3/5/4/3).
- Los 10 globals con datos (hero.vehiculoDestacado resuelto).
- `npm run check:content` VERDE contra el HTML servido por Payload (gate de fidelidad byte a byte). Para esto, si el frontend aún lee `src/content`, corré check:content igual (debe seguir verde) Y agregá una verificación mínima por consulta directa de que los textos sembrados coinciden con los fixtures; la validación contra render Payload completa se cierra en los prompts de migración (07–11). Documentá en CLAUDE.md el alcance del check en este paso.
- typecheck 0; lint 0; smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- ECONNREFUSED :5432 → `docker compose up postgres -d`.
- "duplicate key" al re-sembrar → upsert mal (clave natural equivocada) → revisá el `where`.
- hero.vehiculoDestacado null → seed corrió antes que vehiculos → respetá el orden (vehiculos → hero).
- tipos desactualizados → `npm run generate:types`.
- export inexistente (nombre distinto al CDD) → adaptá al real y registrá divergencia en CLAUDE.md.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO` con el error literal.

AUTOVALIDACIÓN Y CIERRE
seed idempotente verificado; check:content verde; typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md` (§Estado + §Decisiones divergencias); commit: `Step 027: 027-seeds-1a1-idempotentes`. Reporte honesto (counts + divergencias).
```

```text
Prompt 07/18 — Migración grupo A: layout + globals de home (nav/announcement/site, Hero, TrustBar, QuickSearch)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
La base ya sirve todo el contenido. Empezás la migración de menor riesgo: el `(frontend)/layout.tsx` y la parte alta de home. Los bloques MANTIENEN su shape de props idéntico; solo dejan de importar VALORES de `src/content` (pueden seguir importando TIPOS desde `payload-types`). La consulta se hace SOLO en el componente servidor de ruta (layout RSC / home page.tsx).
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4 y `migration-map.json`) referencia. `graphify query "layout Hero TrustBar QuickSearch imports"` y `graphify explain` para ver props y consumidores antes de tocar. Skill: `arquitectura-headless` (y `design-engineer-motion`/`guardian-espacial-tipografico` solo si rozás UI — no deberías).

MANDATO DE ARQUITECTURA (verificado): datos SOLO con `const payload = await getPayload({ config })` + `findGlobal`/`find` en `layout.tsx`/`page.tsx` RSC — JAMÁS `fetch('/api')` ni rutas propias; mutación solo Server Actions; `'use client'` solo en hojas; secretos sin `NEXT_PUBLIC_`; Tailwind sin arbitrarios/hex; sin CSS custom; aislamiento de grupos. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; cero cambios visuales/texto. `shots/` y la suite Fase 1 son el detector.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada (`npm run seed`).

OBJETIVO
Migrar a Payload: `(frontend)/layout.tsx` (nav, announcement, site), `blocks/Hero.tsx` (hero + vehiculoDestacado), `blocks/TrustBar.tsx` (trustBar), `ui/QuickSearch.tsx` (rangos, marcas, labels). La consulta vive en layout RSC y home `page.tsx`; los bloques reciben props.

CONSULTAS LITERALES (reemplazan imports de valores)
En `(frontend)/layout.tsx` (RSC):
  const payload = await getPayload({ config })
  const [nav, announcement, site] = await Promise.all([
    payload.findGlobal({ slug: 'nav' }),
    payload.findGlobal({ slug: 'announcement' }),
    payload.findGlobal({ slug: 'site' }),
  ])
  // pasar nav/announcement/site a NavShell/FooterShell/barra con el MISMO shape que hoy importan de content.
En home `src/app/(frontend)/page.tsx` (RSC):
  const hero = await payload.findGlobal({ slug: 'hero' })
  const vehiculoDestacado = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: (typeof hero.vehiculoDestacado==='object'? hero.vehiculoDestacado.slug : undefined) } }, limit:1 })
    // hero.vehiculoDestacado ya viene poblado por la relación; usá ese objeto directamente si depth lo trae.
  const trustBar = await payload.findGlobal({ slug: 'trustBar' })
  const [anioRangos, precioRangos, marcas] = await Promise.all([
    payload.find({ collection:'searchRangosAnio', sort:'order', limit:100 }),
    payload.find({ collection:'searchRangosPrecio', sort:'order', limit:100 }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
  ])
  // Adaptá los objetos al shape EXACTO que Hero/QuickSearch/TrustBar esperan hoy (mismos nombres de props).

Regla: si el shape de Payload difiere del que el bloque espera (p.ej. `docs` vs array, o relación poblada vs slug), hacé el mapeo en la page.tsx, NO cambies el bloque más allá de su import de tipos.

INSTRUCCIONES
1. graphify: anotá el shape de props exacto de Hero/TrustBar/QuickSearch y qué exporta hoy layout. 2. Migrá `layout.tsx` a findGlobal (nav/announcement/site). 3. En home page.tsx traé hero/vehiculoDestacado/trustBar/rangos/marcas y pasalos como props con shape idéntico. 4. Quitá de Hero/TrustBar/QuickSearch los imports de VALORES de `src/content` (dejá imports de tipos si hace falta, o tipá con payload-types). 5. `npm run dev` y revisá home + header/footer. 6. Sacá screenshots de home (mismos viewports que `shots/`) y comparalos: sin diff visual ni de texto. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No toques ningún otro bloque/ruta (van en 08–11). No cambies estilos, textos, orden ni shapes de props.
- No consultes Payload en componentes hoja (solo layout/page RSC). No uses `fetch('/api')`.
- No `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN (mecánico)
- `npm run check:content` VERDE contra el render de Payload para header/hero/trustBar/quicksearch.
- Suite Fase 1 de esas áreas verde: `npm run test:e2e:smoke`, y los specs de hero/shell si existen.
- Screenshots de home sin diferencia contra `shots/`.
- grep: cero `fetch('/api')` nuevo; los bloques ya no importan valores de `src/content`.
- typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- home vacía / relación null → hero.vehiculoDestacado no poblado → subí `depth` en findGlobal o resolvé por slug.
- diff visual → shape de props alterado → volvé al shape original mapeando en page.tsx.
- ECONNREFUSED → postgres abajo → `docker compose up postgres -d` (necesitás base sembrada).
- `use client` error al llamar getPayload → estás consultando en una hoja → subí la consulta a page/layout.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + smoke + specs del área verdes; screenshots comparados vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 028: 028-migracion-grupoA-layout-hero-trustbar-quicksearch`. Reporte honesto.
```

```text
Prompt 08/18 — Migración grupo B: listados de home (FeaturedCatalog, HowItWorks, Differentiators, Testimonials, Faq)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Sigue la migración de home: las secciones de listado. Consulta SOLO en home `page.tsx`; bloques con shape de props idéntico.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, migration-map) referencia. `graphify query "FeaturedCatalog HowItWorks Differentiators Testimonials Faq props"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; sin cambios visuales/texto; `shots/` + suite Fase 1 detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. (El grupo A ya migrado.)

OBJETIVO
Migrar `FeaturedCatalog` (vehiculos destacados + marcas), `HowItWorks` (steps + sectionHeadings.stepsTitulo), `Differentiators` (features + sectionHeadings.featuresTitulo), `Testimonials` (testimonials + testimonialsTitulo), `Faq` (faq + faqTitulo). Consulta en home `page.tsx`, props hacia abajo.

CONSULTAS LITERALES (en home page.tsx, junto a las del grupo A)
  const [destacados, marcas, steps, features, testimonials, faq, headings] = await Promise.all([
    payload.find({ collection:'vehiculos', where:{ destacado:{ equals:true }, _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
    payload.find({ collection:'steps', sort:'order', limit:100 }),
    payload.find({ collection:'features', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'testimonials', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.find({ collection:'faq', where:{ _status:{ equals:'published' } }, sort:'order', limit:100 }),
    payload.findGlobal({ slug:'sectionHeadings' }),
  ])
  // Pasá a cada bloque: FeaturedCatalog(destacados.docs, marcas.docs, headings.catalogoDestacado*), HowItWorks(steps.docs, headings.stepsTitulo), Differentiators(features.docs, headings.featuresTitulo), Testimonials(testimonials.docs, headings.testimonialsTitulo), Faq(faq.docs, headings.faqTitulo).
  // Si tu versión usa `status` explícito en vez de `_status`, ajustá el where (documentado en Prompt 02).

Estado vacío: preservá el fallback exacto de Fase 1 — si `destacados.docs.length===0`, el bloque muestra `catalogoDestacadoVacio` (TXT-022) igual que hoy. No cambies esa lógica de render.

INSTRUCCIONES
1. graphify: shapes de props exactos. 2. Agregá las consultas a home page.tsx. 3. Quitá los imports de valores de `src/content` en los 5 bloques; tipá con payload-types. 4. Verificá que `icono` (features/steps) sigue mapeándose por nombre lucide como hoy. 5. `npm run dev`, revisá las 5 secciones. 6. Screenshots de home vs `shots/`: sin diff. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No toques catálogo/detalle/forms/legales (van después). No cambies estilos/textos/orden/props.
- No consultes en hojas. No `fetch('/api')`. Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para estas secciones contra render Payload.
- Specs Fase 1 relevantes (featured, content-sections) + smoke verdes.
- Screenshots home sin diff vs `shots/`. grep: cero `fetch('/api')` nuevo; bloques sin imports de valores de content. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- destacados vacío pero había 12 → filtro `destacado`/`_status` mal → revisá el where y el mecanismo status de tu versión.
- icono roto → el bloque esperaba string y recibe objeto → asegurá que `icono` llega como el nombre lucide string.
- orden distinto → falta `sort:'order'` o `order` mal sembrado → revisá seed (order=índice).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 029: 029-migracion-grupoB-listados-home`. Reporte honesto.
```

```text
Prompt 09/18 — Migración grupo C: ContactCta + ContactForm + TasacionForm + /gracias  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Migrás el copy visible de la CTA y los formularios de home, más la página `/gracias`. IMPORTANTE: en este paso migra SOLO el COPY (labels/placeholders/errores visibles) desde `formCopy`/`sectionHeadings`/`site`. La lógica de submit (Server Action, honeypot, zod, redirect) NO se toca acá — eso es el Prompt 12.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, §1.7) referencia. `graphify query "ContactCta ContactForm TasacionForm gracias copy props"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC (el copy se trae en home page.tsx y en /gracias page.tsx y baja por props a los forms, que son client leaves), cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: shape de props idéntico; UX de forms y textos EXACTOS.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A y B migrados.

OBJETIVO
Migrar copy de: `ContactCta` (sectionHeadings.contactoCta* + formCopy + site para WhatsApp), `ContactForm` (formCopy por prop), `TasacionForm` (formCopy por prop), `(frontend)/gracias/page.tsx` (formCopy.gracias*).

CONSULTAS LITERALES
En home page.tsx:
  const [headings, formCopy, site] = await Promise.all([
    payload.findGlobal({ slug:'sectionHeadings' }),
    payload.findGlobal({ slug:'formCopy' }),
    payload.findGlobal({ slug:'site' }),
  ])
  // ContactCta recibe contactoCtaTitulo/Subtitulo/Alternativa (headings), tasacionTitulo/Subtitulo (headings), site (whatsapp), y el copy de trigger (formCopy.frmTriggerTasacion).
  // ContactForm recibe el subconjunto frmLabel*/frmPh*/frmBoton*/frmErrorBanner de formCopy.
  // TasacionForm recibe frmLabel*Auto/frmPh*Auto/frmBotonTasacion/frmErrAnio/frmErrKm de formCopy.
En `(frontend)/gracias/page.tsx` (RSC):
  const formCopy = await payload.findGlobal({ slug:'formCopy' })
  // usa graciasTitulo/graciasTexto/graciasCta con el MISMO shape que hoy importa de content/leads.

NOTA CRÍTICA (no-regresión): los `frmErr*`/`frmErrorBanner` que usa la VALIDACIÓN server-side de la Server Action NO se migran acá; se mantienen como fixture importado de `content/leads` (decisión CDD §4.5). Acá solo migrás el copy VISIBLE del render. Los strings del fixture y los seeds de `formCopy` son el mismo valor (lo verifica check:content). No unifiques ni borres el fixture en este paso.

INSTRUCCIONES
1. graphify: shape de props de los 3 bloques y de /gracias. 2. Traé formCopy/headings/site en home page.tsx y en /gracias page.tsx. 3. Pasá el copy por props a ContactCta/ContactForm/TasacionForm con shape idéntico; quitá de esos bloques los imports de VALORES de copy de `src/content` (dejá el fixture de errores server-side donde está). 4. `npm run dev`: revisá CTA, ambos forms y /gracias. 5. Screenshots home + /gracias vs `shots/`. 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No toques la Server Action, ni honeypot, ni zod, ni redirect, ni `appendLead` (Prompt 12).
- No cambies el markup/estilo/UX de los forms ni el texto. No consultes Payload en hojas. No `fetch('/api')`.
- Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para CTA/forms/gracias contra render Payload.
- Specs Fase 1 de forms + smoke verdes; el envío del form sigue funcionando (aún escribe a jsonl — no se migró la persistencia).
- Screenshots home + /gracias sin diff vs `shots/`. grep: cero `fetch('/api')`; bloques sin imports de valores de copy. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- error banner distinto → mezclaste fixture server-side con copy migrado → dejá el fixture de errores intacto.
- /gracias sin texto → findGlobal no llega a la page → confirmá que es RSC (sin 'use client').
- prop faltante rompe el form → shape alterado → mapeá al shape original.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs forms + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 030: 030-migracion-grupoC-cta-forms-gracias`. Reporte honesto.
```

```text
Prompt 10/18 — Migración grupo D: catálogo /vehiculos + /vehiculos/[slug] + Related  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Migrás las rutas de catálogo y detalle. Consulta en las page.tsx RSC; filtros/orden/labels intactos.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4, §1.8, migration-map) referencia. `graphify query "vehiculos page slug Related filterVehiculos labels"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en page RSC, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: la lógica de filtros/orden (`filterVehiculos`) y los labels renderizan idénticos; `shots/` + suite detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–C migrados.

OBJETIVO
Migrar `(frontend)/vehiculos/page.tsx` (lista + uiLabels + marcas para filtros), `(frontend)/vehiculos/[slug]/page.tsx` (vehículo + uiLabels + site para WhatsApp/spec), `blocks/Related.tsx` (relacionados por misma marca/estado + sectionHeadings.relacionadosTitulo).

CONSULTAS LITERALES
`/vehiculos/page.tsx` (RSC):
  const [lista, uiLabels, marcas] = await Promise.all([
    payload.find({ collection:'vehiculos', where:{ _status:{ equals:'published' } }, sort: /* mismo default de Fase 1, p.ej. '-fechaPublicado' */, limit:1000 }),
    payload.findGlobal({ slug:'uiLabels' }),
    payload.find({ collection:'marcas', sort:'order', limit:100 }),
  ])
  // El filtrado/orden por querystring sigue haciéndose con filterVehiculos() del cliente/servidor como hoy, sobre lista.docs.
  // catalogoContador: interpolá el token {n} en el RSC (uiLabels.catalogoContador.replace('{n}', String(count))).
`/vehiculos/[slug]/page.tsx` (RSC):
  const res = await payload.find({ collection:'vehiculos', where:{ slug:{ equals: params.slug }, _status:{ equals:'published' } }, limit:1 })
  const vehiculo = res.docs[0]; if (!vehiculo) notFound()
  const [uiLabels, site] = await Promise.all([ payload.findGlobal({slug:'uiLabels'}), payload.findGlobal({slug:'site'}) ])
  // spec labels desde uiLabels.specLabel*; estado/transmision labels desde uiLabels.estadoLabels/transmisionLabels; WhatsApp desde site (interpolá {modelo}/{id} como hoy).
`Related` (desde [slug]/page.tsx):
  const relacionados = await payload.find({ collection:'vehiculos', where:{ marca:{ equals: vehiculo.marca?.id ?? vehiculo.marca }, _status:{ equals:'published' }, id:{ not_equals: vehiculo.id } }, limit: /* mismo límite Fase 1 */ })
  const headings = await payload.findGlobal({ slug:'sectionHeadings' }) // relacionadosTitulo
  // pasá relacionados.docs + relacionadosTitulo con shape idéntico.

Interpolaciones que se mueven al RSC (antes eran funciones/tokens): `catalogoContador` ({n}), WhatsApp mensaje ({modelo}/{id}), metaDetalle* (se cierran en Prompt 11). Mantené el resultado EXACTO.

INSTRUCCIONES
1. graphify: shape de props de la lista, la card, el detalle, Related; confirmá el sort default y la firma de filterVehiculos. 2. Migrá las 2 rutas + Related a getPayload. 3. Quitá imports de valores de content en esas rutas/bloque; tipá con payload-types. 4. Verificá filtros por querystring, orden, contador, chips, estados vacíos (catalogoFiltroVacio si 0 resultados). 5. `npm run dev`: catálogo + un detalle + related. 6. Screenshots `/vehiculos` y un `/vehiculos/[slug]` vs `shots/`. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No cambies filterVehiculos, ni el orden, ni labels, ni el markup. No consultes en hojas. No `fetch('/api')`.
- No migres SEO/sitemap/legales (Prompt 11). Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para catálogo/detalle/related contra render Payload.
- Specs Fase 1 (catalog, detalle) + smoke verdes; filtros/orden/contador idénticos; estado vacío correcto.
- Screenshots `/vehiculos` y detalle sin diff vs `shots/`. grep: cero `fetch('/api')`. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- detalle 404 en slug válido → filtro `_status` o slug mal → revisá where; confirmá seed published.
- contador con "{n}" literal → falta el replace del token → interpolá en RSC.
- relacionados incluye el propio vehículo → falta `id not_equals` → agregalo.
- relación marca como id vs objeto → normalizá `vehiculo.marca?.id ?? vehiculo.marca`.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + specs catálogo/detalle + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 031: 031-migracion-grupoD-catalogo-detalle-related`. Reporte honesto.
```

```text
Prompt 11/18 — Migración grupo E: legales + not-found + sitemap + OG + metadata (error.tsx fixture)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Última migración de rutas: legales, not-found, y todo lo SEO (sitemap, opengraph-image, generateMetadata). `error.tsx` (client boundary) NO se migra: mantiene fixture `src/content/errors.ts` por diseño.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4.6, §1.1, §1.5, §1.9) referencia. `graphify query "privacidad terminos not-found sitemap opengraph metadata errors"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local en server (page/route/metadata/sitemap/OG son server), cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: metas, URLs y textos legales IDÉNTICOS; `shots/` + suite + seo spec detectan regresión.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–D migrados.

OBJETIVO
Migrar `/privacidad` y `/terminos` (legal), `not-found.tsx` (errorPages), `sitemap.ts` (vehiculos published + site), `opengraph-image.tsx` (site.seo), y `generateMetadata` de home/catálogo/detalle/gracias/privacidad/terminos (site.seo con interpolación de tokens en RSC). Dejar `error.tsx` con fixture y documentar la excepción.

CONSULTAS LITERALES
`/privacidad/page.tsx` y `/terminos/page.tsx` (RSC):
  const legal = await payload.findGlobal({ slug:'legal' })
  // usa legal.actualizadoLabel + legal.privacidad.{titulo,actualizado,cuerpo[]} (cuerpo = array de {parrafo}; renderizá cada parrafo como hoy renderizabas cada string de cuerpo:string[]).
`not-found.tsx` (RSC — es server en Next):
  const errorPages = await payload.findGlobal({ slug:'errorPages' })
  // notFoundTitulo/notFoundTexto/volverAlInicio con el mismo shape.
`sitemap.ts` (server):
  const payload = await getPayload({ config })
  const vehiculos = await payload.find({ collection:'vehiculos', where:{ _status:{ equals:'published' } }, limit:1000 })
  // construí URLs con NEXT_PUBLIC_SERVER_URL + slugs, igual que hoy.
`opengraph-image.tsx` (server): const site = await payload.findGlobal({ slug:'site' }) // usa site.seo.ogClaim etc.
`generateMetadata` (cada ruta): traé site.seo y resolvé los patrones con tokens:
  - detalle: metaDetalleTitulo.replace('{modelo}', v.modelo).replace('{anio}', String(v.anio)); metaDetalleDescripcion.replace('{modelo}',…).replace('{anio}',…).replace('{km}', formatKm(v.kilometraje)).replace('{transmision}', labelTransmision) — MISMO resultado que la función de Fase 1.
  - home/catalogo/gracias/privacidad/terminos: usar los meta* directos.

EXCEPCIÓN error.tsx (§4.6): `error.tsx` es `'use client'` (requerido por Next) y NO puede llamar getPayload. Sus 2 strings (`errorBoundaryTexto`, `volverAlInicio`) PERMANECEN en `src/content/errors.ts` como fixture. Se siembran igualmente en `errorPages` (ya hecho en 06) para coherencia del admin. No lo migres. Documentá esta excepción en CLAUDE.md §Decisiones (mismo texto renderizado, no es regresión).

Estado error de DB: en las rutas RSC, ante fallo de conexión Postgres, capturá y renderizá el fallback vacío de Fase 1 (nunca stack trace); `error.tsx` cubre el resto.

INSTRUCCIONES
1. graphify: firmas actuales de generateMetadata, sitemap, OG, y shape de legal/errors. 2. Migrá legales, not-found, sitemap, OG, y todas las generateMetadata con interpolación de tokens. 3. Verificá el mapeo cuerpo:string[] → array {parrafo}. 4. Dejá error.tsx intacto (fixture) y documentá. 5. `npm run dev`: revisá /privacidad, /terminos, una 404, view-source de metas, /sitemap.xml, OG. 6. Screenshots de legales vs `shots/`. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No migres error.tsx ni borres `src/content/errors.ts`. No cambies el markup legal ni las metas (mismo texto).
- No consultes en hojas. No `fetch('/api')`. Sin `NEXT_PUBLIC_` en secretos (NEXT_PUBLIC_SERVER_URL sí es público, no secreto). Sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- `npm run check:content` verde para legales/not-found; `e2e/seo.spec.ts` (o equivalente) verde: metas de home/catálogo/detalle/gracias idénticas; sitemap con los slugs published; OG generado.
- smoke verde; screenshots legales sin diff vs `shots/`. grep: cero `fetch('/api')`; `error.tsx` sigue con fixture. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- metaDetalle con "{modelo}" literal → falta replace de tokens → interpolá en generateMetadata.
- cuerpo legal vacío → mapeo string[]→{parrafo} mal → revisá seed y render.
- sitemap incluye drafts → falta filtro `_status` → agregalo.
- error.tsx roto por intentar getPayload → revertí a fixture (es la decisión).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
check:content + seo spec + smoke verdes; screenshots vs `shots/`; `graphify . --update --code-only`; `CLAUDE.md` (§Decisiones: excepción error.tsx); commit: `Step 032: 032-migracion-grupoE-legales-notfound-seo`. Reporte honesto.
```

```text
Prompt 12/18 — Server Actions de leads → payload.create (retiro de data/leads.jsonl)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
El frontend ya lee todo de Payload. Falta migrar la PERSISTENCIA de los formularios: `submitContacto` y `submitTasacion` en `src/lib/actions/leads.ts` pasan de escribir `data/leads.jsonl` a `payload.create` (Local API con overrideAccess). Honeypot, zod, mapeo de errores, redirect y el `lead_submit` de /gracias: SIN cambios.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4.5) referencia. `graphify query "submitContacto submitTasacion appendLead leads.ts"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): mutación SOLO por Server Actions con `getPayload({config})` + `payload.create` (Local API) — cero `fetch('/api')`; secretos sin `NEXT_PUBLIC_`; `'use client'` solo hojas; sin Tailwind arbitrario/hex; sin CSS custom. Una violación invalida el paso.
NO-REGRESIÓN: honeypot, esquemas zod, mensajes de error por campo, redirect y UX IDÉNTICOS. Solo cambia dónde se guarda el lead.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada.

OBJETIVO
Reemplazar `appendLead()` (escribe jsonl) por `payload.create({ collection:'leads', ... , overrideAccess:true })`. Retirar `LEADS_FILE` de `.env.example`. Mantener los `frmErr*` como fixture importado de `content/leads` (constantes de validación server-only — decisión CDD §4.5).

CÓDIGO DE REFERENCIA (dentro de la Server Action, tras validar zod y descartar honeypot)
  import { getPayload } from 'payload'
  import config from '@payload-config'
  // ...
  const payload = await getPayload({ config })
  await payload.create({
    collection: 'leads',
    overrideAccess: true, // el visitante anónimo no está autenticado; la Action usa Local API con override
    data: {
      formType: lead.form_type,           // 'contacto' | 'tasacion'
      nombre: lead.nombre,
      telefono: lead.telefono,
      email: lead.email,
      mensaje: lead.mensaje,
      vehiculoInteres: lead.vehiculoInteres,
      marcaAuto: lead.marcaAuto,
      modeloAuto: lead.modeloAuto,
      anioAuto: lead.anioAuto,
      kmAuto: lead.kmAuto,
      privacidad: lead.privacidad,
      userAgent: lead.userAgent,
      status: 'nuevo',
    },
  })
  // Mantené el redirect('/gracias?tipo=...') y todo lo demás igual. Adaptá los nombres de campo al shape REAL del objeto `lead` de Fase 1 (mapeá form_type -> formType).

INSTRUCCIONES
1. graphify: leé `src/lib/actions/leads.ts` y el shape exacto del objeto lead + de dónde salen los `frmErr*`. 2. Reemplazá el cuerpo de `appendLead` (o su llamada) por `payload.create` con overrideAccess. 3. Eliminá el uso de `LEADS_FILE`/escritura a `data/leads.jsonl`; quitá `LEADS_FILE` de `.env.example`. 4. Dejá honeypot/zod/errores/redirect intactos; los `frmErr*` siguen importados de content/leads como fixture. 5. `npm run dev`: enviá ContactForm y TasacionForm; verificá en `/admin` → Contactos que aparecen con `status:nuevo` y los campos correctos (condicionales según tipo). 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No toques el markup/UX de los forms ni los textos. No cambies zod/honeypot/redirect. No expongas create público en REST.
- No uses `fetch('/api')`. No `NEXT_PUBLIC_` en secretos. Sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- Enviar contacto → 1 lead `formType:contacto, status:nuevo` en la base con nombre/telefono/email/mensaje/vehiculoInteres/privacidad/userAgent.
- Enviar tasación → 1 lead `formType:tasacion, status:nuevo` con marcaAuto/modeloAuto/anioAuto/kmAuto.
- Honeypot lleno → NO crea lead (igual que Fase 1). zod inválido → mismos mensajes de error, sin crear.
- `data/leads.jsonl` ya no se escribe; `LEADS_FILE` no está en `.env.example`.
- Specs forms Fase 1 + smoke verdes; typecheck 0; lint 0; grep cero `fetch('/api')`. `CLAUDE.md`; commit.

RUNBOOK
- create falla por access → falta `overrideAccess:true` → agregalo.
- campo required faltante (privacidad) → mapeo incompleto → completá el data.
- form_type vs formType → mapeá explícitamente.
- ECONNREFUSED → postgres abajo → `docker compose up postgres -d`.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Envío verificado en admin (contacto+tasación); specs forms + smoke verdes; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 033: 033-server-actions-leads-payload-create`. Reporte honesto.
```

```text
Prompt 13/18 — Revalidación (ISR + on-demand) y draft/published  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
Con todo migrado y los leads persistiendo, activás la revalidación: ISR piso 300s + hooks on-demand que revalidan al PUBLICAR. Y verificás draft→published de punta a punta.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§4 Revalidación, §5 draft/published) referencia. `graphify query "frontend routes revalidate collections hooks"`. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom. Los hooks corren server-side. Una violación invalida el paso.
NO-REGRESIÓN: la revalidación no cambia el render; solo cuándo se actualiza. Sin cambios visuales.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Grupos A–E + leads migrados.

OBJETIVO
1) `export const revalidate = 300` en todas las rutas de `(frontend)`. 2) Hooks `afterChange`/`afterDelete` en colecciones/globals que llaman `revalidatePath` según el mapa. 3) Solo revalidar al publicar (status published), no en draft.

MAPA DE REVALIDACIÓN (implementá con un helper `revalidate` reutilizable)
- vehiculos, marcas → revalidatePath('/') + revalidatePath('/vehiculos') + revalidatePath('/vehiculos/[slug]','page').
- globals de home (hero, trustBar, sectionHeadings, announcement, nav, site, formCopy) → revalidatePath('/', 'layout').
- legal → revalidatePath('/privacidad') + revalidatePath('/terminos').
- formCopy → revalidatePath('/') + revalidatePath('/gracias').
- vehiculoDestacado (hero) y relacionados → revalidan '/' al publicar el vehículo referenciado.

CÓDIGO DE REFERENCIA (hook en una colección con drafts, p.ej. Vehiculos.ts)
  import { revalidatePath } from 'next/cache'
  hooks: {
    afterChange: [({ doc, previousDoc }) => {
      const isPublished = doc._status === 'published' // o doc.status==='published' según tu versión
      if (!isPublished) return doc
      revalidatePath('/'); revalidatePath('/vehiculos'); revalidatePath('/vehiculos/[slug]', 'page')
      return doc
    }],
    afterDelete: [({ doc }) => { revalidatePath('/'); revalidatePath('/vehiculos'); revalidatePath('/vehiculos/[slug]','page'); return doc }],
  }
  // Para globals, usá afterChange con revalidatePath('/', 'layout') (o las rutas específicas del mapa).
  // Importá revalidatePath dinámicamente si tu setup lo requiere para evitar acoplar el config a next/cache en contextos no-request; documentá la decisión.

E2E NUEVO (agregá a `e2e/cms.spec.ts` — parte draft/published; el login helper se completa en Prompt 15 si aún no existe):
  // 1) crear/editar un vehículo en draft → NO aparece en /vehiculos.
  // 2) publicarlo → aparece en /vehiculos tras revalidación.
  // 3) editar hero.headline y publicar → '/' refleja el nuevo headline; revertir.

INSTRUCCIONES
1. graphify: listá todas las rutas de (frontend) y confirmá el mecanismo status de tu versión (_status vs status). 2. Agregá `export const revalidate = 300` a cada ruta. 3. Agregá hooks afterChange/afterDelete por colección/global según el mapa, con guardia de publicado. 4. Escribí el E2E draft/published. 5. `npm run dev`: probá manualmente editar+publicar hero y un vehículo draft. 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No cambies el render ni los shapes. No revalides en draft. No uses `fetch('/api')`.
- Sin `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN
- Todas las rutas de (frontend) tienen `revalidate = 300` (grep).
- Editar y PUBLICAR hero.headline → '/' muestra el nuevo texto (E2E verde); revertido queda igual.
- Vehículo en draft ausente de /vehiculos; publicado presente (E2E verde).
- Suite Fase 1 + smoke verdes (revalidación no rompe render). typecheck 0; lint 0; grep cero `fetch('/api')`. `CLAUDE.md`; commit.

RUNBOOK
- cambio no se refleja → revalidatePath con patrón de ruta incorrecto → usá el `[slug]` + tipo 'page' correcto.
- revalida en draft → falta guardia isPublished → agregala.
- build error por next/cache en config → importá revalidatePath dentro del hook, no en top-level del config.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
E2E draft/published + suite Fase 1 + smoke verdes; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 034: 034-revalidacion-y-draft-published`. Reporte honesto.
```

```text
Prompt 14/18 — Admin UX: roles/access, agrupación, vista de leads + export CSV  [CAPACIDAD: ALTO]

CONTEXTO
El panel funciona; ahora endurecés y pulís la experiencia del admin: matriz de permisos admin/editor, agrupación del sidebar, defaultColumns, filtros de leads y export CSV. Solo admin/access y componentes del panel — cero UI de `(frontend)`.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§1.12, §5) referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')` desde `(frontend)`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo hojas, aislamiento `(frontend)`/`(payload)`. El export CSV vive DENTRO del admin (`(payload)`), nunca como ruta pública. Una violación invalida el paso.
NO-REGRESIÓN: no tocar el frontend público ni sus datos.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Migración completa (07–13).

OBJETIVO
1) Matriz de permisos §1.12 en el `access` de cada recurso. 2) `admin.group` del sidebar. 3) `defaultColumns` de vehiculos/leads/testimonials. 4) Vista de leads con filtros (formType, status, rango createdAt) + `admin.listSearchableFields`. 5) Export CSV de leads (componente admin, solo autenticado).

MATRIZ DE PERMISOS (implementá helpers reutilizables)
- Contenido (vehiculos, marcas, features, steps, testimonials, faq, rangos, globals): admin=crear/editar/borrar/publicar; editor=crear/editar/publicar, SIN borrar (`delete: admin`).
- leads: admin=leer/editar/borrar/export; editor=leer/editar/export, SIN borrar (`delete: admin`).
- media: admin=full; editor=crear/leer/editar (`delete: admin`).
- users: admin=full; editor=solo su propio perfil (`update: self-or-admin`, `read: authenticated`, `create/delete: admin`).
  Ejemplo helpers: `const admin = ({req}) => req.user?.role==='admin'`; `const authed = ({req}) => Boolean(req.user)`; `const selfOrAdmin = ({req,id}) => req.user?.role==='admin' || req.user?.id===id`.

AGRUPACIÓN SIDEBAR (admin.group)
- Catálogo: vehiculos, marcas, searchRangosAnio, searchRangosPrecio.
- Home: features, steps, testimonials, faq.
- Textos del sitio: globals site, nav, announcement, hero, trustBar, legal, sectionHeadings, formCopy, uiLabels, errorPages.
- Contactos: leads.
- Sistema: users, media.

defaultColumns: vehiculos → [modelo, marca, anio, precio, estado, destacado, status]; leads → [formType, nombre, telefono, status, createdAt]; testimonials → [nombre, ubicacion, rating].

EXPORT CSV (leads): botón custom en la vista lista vía `admin.components.beforeListTable` que consulta `leads` con los filtros activos y descarga CSV con columnas: formType, nombre, telefono, email, mensaje, marcaAuto, modeloAuto, anioAuto, kmAuto, status, createdAt. Solo visible para usuarios autenticados. Escapá comillas/comas correctamente. Alternativa mínima si el componente se complica: un endpoint protegido DENTRO de `(payload)` que emite CSV (nunca ruta pública de `(frontend)`); documentá cuál usaste.

INSTRUCCIONES
1. Creá/centralizá los helpers de access y aplicalos a cada colección/global. 2. Agregá admin.group y defaultColumns. 3. Configurá filtros/listSearchableFields en leads. 4. Implementá el componente de export CSV (beforeListTable). 5. `npm run generate:types`. 6. Probá en `/admin`: creá un usuario editor, verificá que NO puede borrar contenido/leads y que solo edita su perfil; probá el CSV con filtros. 7. `CLAUDE.md`. 8. Commit.

QUÉ NO HACER
- No toques `(frontend)` ni su render/datos. No expongas leads/export en ruta pública. No `fetch('/api')` desde el sitio público.
- No `NEXT_PUBLIC_` en secretos. Sin Tailwind arbitrario/hex ni CSS custom en el frontend (el panel usa el sistema de Payload, no tu Tailwind).

CRITERIO DE ACEPTACIÓN
- Editor NO puede borrar vehiculos/leads/media (probado); editor solo edita su perfil; admin puede todo.
- Sidebar agrupado (Catálogo/Home/Textos del sitio/Contactos/Sistema); defaultColumns correctas.
- Filtros de leads por formType/status/createdAt funcionan; export CSV descarga con las columnas y respeta filtros; no accesible sin sesión.
- generate:types OK; typecheck 0; lint 0; smoke Fase 1 verde. `CLAUDE.md`; commit.

RUNBOOK
- editor puede borrar → `delete` no restringido a admin → corregí access.
- CSV vacío → no respeta filtros activos → pasá los where de la vista al query.
- users editor ve otros perfiles → `read` demasiado abierto → mantené authenticated + update self.
- componente admin rompe build → firma de beforeListTable distinta en tu versión → usá la alternativa endpoint protegido.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Roles probados; CSV verificado; smoke Fase 1 verde; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 035: 035-admin-roles-access-leads-csv`. Reporte honesto.
```

```text
Prompt 15/18 — QA gate del CMS (E2E CMS + leads-admin + draft/published, axe, validadores)  [CAPACIDAD: ALTO]

CONTEXTO
Todo el CMS está integrado. Ahora sellás el gate de Fase 2 en Chromium: la suite completa de Fase 1 sigue verde + los E2E nuevos del flujo CMS, axe, check:tokens y los validadores del orquestador. La corrida cross-engine contra Docker es el Prompt 17.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§8) referencia. Skill: `arquitectura-headless` + `webapp-testing` si está disponible.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')` en RSC, mutación solo Server Actions, `'use client'` solo hojas, secretos sin `NEXT_PUBLIC_`, Tailwind sin arbitrarios/hex, sin CSS custom, tokens/escala 4-8pt intactos. Una violación invalida el paso.
NO-REGRESIÓN: la suite Fase 1 no se degrada; ni un test se afloja para "pasar".

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy · base sembrada. Integración 07–14 completa.

OBJETIVO
Agregar y dejar verdes: `e2e/cms.spec.ts` (login→editar→publicar→reflejar→revertir), `e2e/leads-admin.spec.ts` (enviar forms→leads en admin con status:nuevo→export CSV con filas), E2E draft/published (Prompt 13 ya lo esboza; consolidá acá). Script `test:e2e:cms`. Correr axe (a11y 27), check:content (render Payload), check:tokens, smoke (60), y confirmar validadores.

TESTS LISTOS PARA PEGAR (esqueleto; ajustá selectores a tu admin/versión)
`e2e/helpers.ts` (agregá si no existe un login admin):
  export async function loginAdmin(page) {
    await page.goto('/admin')
    await page.fill('#field-email', process.env.PAYLOAD_ADMIN_EMAIL!)
    await page.fill('#field-password', process.env.PAYLOAD_ADMIN_PASSWORD!)
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin**')
  }
`e2e/cms.spec.ts`:
  test('editar hero.headline se refleja en el sitio', async ({ page }) => {
    await loginAdmin(page)
    await page.goto('/admin/globals/hero')
    const nuevo = 'QA HEADLINE ' + Date.now()
    const original = await page.inputValue('#field-headline')
    await page.fill('#field-headline', nuevo)
    await page.click('button:has-text("Publicar"), button:has-text("Guardar")')
    await page.goto('/'); await expect(page.locator('h1')).toContainText(nuevo)
    // revertir
    await page.goto('/admin/globals/hero'); await page.fill('#field-headline', original)
    await page.click('button:has-text("Publicar"), button:has-text("Guardar")')
  })
`e2e/leads-admin.spec.ts`:
  test('ContactForm crea lead visible en admin', async ({ page }) => {
    await page.goto('/'); /* completar y enviar ContactForm con datos válidos */
    await expect(page).toHaveURL(/\/gracias/)
    await loginAdmin(page); await page.goto('/admin/collections/leads')
    await expect(page.locator('table')).toContainText('contacto')
  })
  test('export CSV descarga filas', async ({ page }) => {
    await loginAdmin(page); await page.goto('/admin/collections/leads')
    const [ download ] = await Promise.all([ page.waitForEvent('download'), page.click('text=Exportar CSV') ])
    expect(download.suggestedFilename()).toMatch(/\.csv$/)
  })
Agregá `"test:e2e:cms": "playwright test e2e/cms.spec.ts e2e/leads-admin.spec.ts"` a package.json.

INSTRUCCIONES
1. Implementá loginAdmin y los 3 E2E (ajustá selectores reales del admin de tu versión). 2. Agregá el script. 3. Corré, en orden, contra `next dev` (o build local): `test:e2e:cms`, `test:a11y`, `check:content` (render Payload), `check:tokens`, `test:e2e:smoke`. 4. Corré los validadores: grep de `fetch('/api')` en RSC (debe ser 0), getPayload presente, Server Actions para mutación, sin `NEXT_PUBLIC_` en secretos, `'use client'` solo en hojas. 5. Si algo está rojo, arreglá el producto (no el test). 6. `CLAUDE.md`. 7. Commit.

QUÉ NO HACER
- No aflojes asserts ni skipees tests para pasar. No toques UI para "arreglar" un screenshot (investigá la causa). No `fetch('/api')`.
- No `NEXT_PUBLIC_` en secretos; sin Tailwind arbitrario/hex; sin CSS custom.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `test:e2e:cms` verde (login→editar→publicar→reflejar→revertir; leads en admin; CSV descarga).
- `test:a11y` 27 verde; `check:content` verde contra render Payload; `check:tokens` OK; `test:e2e:smoke` 60 verde.
- Validadores: grep cero `fetch('/api')` en RSC; getPayload local; Server Actions; secretos sin `NEXT_PUBLIC_`. typecheck 0; lint 0. `CLAUDE.md`; commit.

RUNBOOK
- login E2E falla → selectores del admin distintos → inspeccioná los `#field-*` reales de tu versión.
- reflejo no aparece → falta revalidatePath (Prompt 13) → revisá el hook.
- flake de carga → subí `retries` local solo para estos specs; el flaky se reporta, no se oculta.
- CSV no descarga → el botón no dispara download → revisá el componente (Prompt 14).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Toda la batería verde (cms+a11y+content+tokens+smoke+validadores); `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 036: 036-qa-gate-cms`. Reporte honesto con los números.
```

```text
Prompt 16/18 — Docker y empaquetado (Dockerfile multi-stage non-root, compose, migraciones+seed, .env.example)  [CAPACIDAD: ALTO]

CONTEXTO
Empaquetás el producto para instalación desde clon limpio con `docker compose up`: build standalone multi-stage non-root, servicio postgres, migraciones + seed al primer arranque, `.env.example` final, `npm audit` sin críticas.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§7, §6) referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, aislamiento de grupos. Una violación invalida el paso.
NO-REGRESIÓN: el empaquetado no cambia el render; el sitio servido por Docker es idéntico.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · QA gate (Prompt 15) verde.

OBJETIVO
`Dockerfile` multi-stage (Next `output:'standalone'`, usuario non-root, healthcheck), `docker-compose.yml` con postgres+app, bootstrap (`payload migrate` + `npm run seed` idempotente) al primer arranque, `.dockerignore`, `.env.example` final (5 envs + retiro de LEADS_FILE), migraciones versionadas.

REFERENCIAS
`next.config`: agregá `output: 'standalone'` (sin alterar otras opciones ni withPayload).
Migraciones: generá con `payload migrate:create` (crea `src/migrations/`); en producción se corre `payload migrate` antes de `next start`; en dev se mantiene `push:true`.
`.dockerignore`: node_modules, .next, .lighthouseci, data, .git, *.md de trabajo, e2e/reportes.
`Dockerfile` (multi-stage):
  # deps
  FROM node:20-alpine AS deps
  WORKDIR /app; COPY package*.json ./; RUN npm ci
  # build
  FROM node:20-alpine AS build
  WORKDIR /app; COPY --from=deps /app/node_modules ./node_modules; COPY . .
  RUN npm run generate:types && npm run build
  # runtime (non-root)
  FROM node:20-alpine AS runtime
  WORKDIR /app; ENV NODE_ENV=production
  RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
  COPY --from=build /app/.next/standalone ./
  COPY --from=build /app/.next/static ./.next/static
  COPY --from=build /app/public ./public
  COPY --from=build /app/src/migrations ./src/migrations
  COPY docker-entrypoint.sh ./; RUN chmod +x docker-entrypoint.sh
  USER nextjs
  HEALTHCHECK --interval=30s --timeout=5s --retries=5 CMD wget -qO- http://localhost:3000/ || exit 1
  CMD ["./docker-entrypoint.sh"]
`docker-entrypoint.sh`: `npx payload migrate` (crea esquema) → `npm run seed` (idempotente, no re-siembra si hay datos) → `node server.js`.
`docker-compose.yml`:
  services:
    postgres: image postgres:16-alpine, env POSTGRES_USER/PASSWORD/DB alineados con DATABASE_URI, volumen pgdata, healthcheck pg_isready.
    app: build ., depends_on postgres (condition: service_healthy), env_file .env, ports "3000:3000", healthcheck a /.
`.env.example` final: DATABASE_URI (host `postgres` en compose), PAYLOAD_SECRET, PAYLOAD_ADMIN_EMAIL, PAYLOAD_ADMIN_PASSWORD, NEXT_PUBLIC_SERVER_URL, (NEXT_PUBLIC_SITE_URL/ANALYTICS_ID si Fase 1 los usa). SIN LEADS_FILE. Ningún secreto con NEXT_PUBLIC_.
Nota: en compose, `DATABASE_URI=postgres://vertice:vertice@postgres:5432/vertice` (host del servicio, no localhost).

INSTRUCCIONES
1. Agregá `output:'standalone'`. 2. Generá migraciones iniciales (`payload migrate:create`). 3. Escribí Dockerfile, entrypoint, compose, .dockerignore, .env.example final. 4. `docker compose build`. 5. Desde estado limpio (`docker compose down -v`), `docker compose up -d`: verificá que migra, siembra y sirve. 6. Abrí `/` y `/admin` en el contenedor. 7. `npm audit --production` (críticas = bloqueante; altas se documentan). 8. `CLAUDE.md`. 9. Commit.

QUÉ NO HACER
- No corras como root. No metas secretos en la imagen ni con `NEXT_PUBLIC_`. No re-siembres destruyendo datos (seed idempotente).
- No cambies el render/UI. No `fetch('/api')`.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- `docker compose down -v && docker compose up -d` desde clon limpio: contenedores healthy; `/` y `/admin` responden 200; la base quedó migrada y sembrada (counts 12/8/4/3/3/5/4/3, admin user).
- Segundo `up` no duplica datos (idempotencia).
- Imagen corre como usuario non-root (`docker exec ... whoami` = nextjs).
- `.env.example` sin LEADS_FILE ni secretos NEXT_PUBLIC_. `npm audit --production` sin críticas. `CLAUDE.md`; commit.

RUNBOOK
- app arranca antes que postgres → falta depends_on healthy → agregá condition service_healthy.
- migrate falla (no migrations) → generá con payload migrate:create y copialas a la imagen.
- standalone no encuentra static/public → faltó COPY de .next/static o public → agregalos.
- seed duplica → clave natural mal / no idempotente → revisá upsert.
- DATABASE_URI apunta a localhost en compose → cambialo a host `postgres`.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
`docker compose up` desde limpio sirve migrado+sembrado; non-root verificado; audit sin críticas; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 037: 037-docker-empaquetado`. Reporte honesto.
```

```text
Prompt 17/18 — QA integral cross-engine contra Docker de producción (DoD §10 punto por punto)  [CAPACIDAD: ALTO]

CONTEXTO
Penúltimo paso: verificación integral contra el DoD §10 del CDD, corriendo las suites F1+F2 en los 3 motores (Chromium+Firefox+WebKit) contra el `next start` DEL CONTENEDOR Docker, Lighthouse manteniendo budgets, y comparación final de screenshots vs `shots/`. Solo verificación y correcciones (sin features, sin UI nueva).
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§8, §10) referencia. Reusá el patrón cross-engine del paso 020 (PW_ENGINE, workers:1, retries:1). Skill: `arquitectura-headless` + `webapp-testing` si está.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')` en RSC, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo hojas, tokens/escala intactos. Una violación invalida el paso.
NO-REGRESIÓN: la suite Fase 1 verde en 3 motores; screenshots sin diff.

PRECONDICIÓN: lint 0 · typecheck 0 · QA gate (15) verde · Docker (16) sirviendo. `docker compose up -d` healthy.

OBJETIVO
Recorrer el DoD §10 punto por punto y dejar evidencia:
[ ] docker up desde limpio migra+siembra+sirve (Prompt 16, re-verificar).
[ ] check:content verde contra render Payload (Docker).
[ ] admin roles admin/editor + export CSV operativos.
[ ] leads persisten (honeypot/zod/redirect idénticos); data/leads.jsonl retirado.
[ ] draft→published reflejado (solo published visible).
[ ] validadores del orquestador verdes.
[ ] suites F1+F2 verdes en Chromium+Firefox+WebKit contra Docker prod.
[ ] Lighthouse mantiene budgets (Perf ≥90, A11y ≥98, CLS 0); /admin EXCLUIDO de Lighthouse.
[ ] cero secretos NEXT_PUBLIC_; .env.example sin valores reales.
[ ] screenshots vs shots/ sin regresión.

INSTRUCCIONES
1. Parametrizá la corrida cross-engine con `PW_ENGINE=all`, `workers:1`, `retries:1`, apuntando la baseURL de Playwright al contenedor (`http://localhost:3000`). NO uses `next dev` (prod pre-renderiza; un dev no aguanta 3 motores). 2. Corré: F1 (smoke, a11y, content-sections, catalog, detalle, seo…) + F2 (cms, leads-admin, draft/published) en los 3 motores. 3. Corré Lighthouse CI contra `/` y `/vehiculos` y un `/vehiculos/[slug]` (excluí `/admin`); verificá budgets §10. 4. Comparación de screenshots vs `shots/` en los mismos viewports. 5. Corré los validadores (grep). 6. Marcá cada checkbox del DoD con evidencia (números, rutas de reporte). 7. Si algo falla, corregí en el arnés/producto SIN tocar UI aprobada; documentá cada divergencia. 8. `CLAUDE.md` (tabla DoD con evidencia). 9. Commit.

QUÉ NO HACER
- No corras cross-engine contra `next dev`. No subas workers (OOM en 8GB). No aflojes budgets ni asserts. No incluyas `/admin` en Lighthouse.
- No toques UI aprobada para "pasar" un screenshot: investigá la causa. No `fetch('/api')`; sin `NEXT_PUBLIC_` en secretos.

CRITERIO DE ACEPTACIÓN (100% mecánico)
- Suites F1+F2 verdes en los 3 motores contra Docker (reportes adjuntos).
- Lighthouse: Perf ≥90, A11y ≥98, CLS 0 en las rutas públicas; /admin excluido.
- check:content verde contra Docker; check:tokens OK.
- Screenshots vs `shots/` sin diff. Validadores verdes (grep cero `fetch('/api')`). Los 10 checkboxes del DoD marcados con evidencia. `CLAUDE.md`; commit.

RUNBOOK
- OOM (Killed:9) en cross-engine → 3 motores en paralelo → `workers:1`.
- WebKit agota waitUntil:load → corré contra prod (Docker), no dev.
- Lighthouse Perf baja → JS first-load (P2 de Fase 1) → confirmá que es el piso conocido del stack (documentado), no una regresión nueva; NO introduzcas LazyMotion aquí (fuera de alcance).
- screenshot diff → migración alteró un shape → corregí el mapeo, no el componente.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO` con evidencia.

AUTOVALIDACIÓN Y CIERRE
DoD §10 completo con evidencia; 3 motores verdes; Lighthouse dentro de budgets; screenshots sin diff; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 038: 038-qa-integral-crossengine-docker`. Reporte honesto punto por punto.
```

```text
Prompt 18/18 — Cierre del producto: README final (instalación, personalización, admin) + resumen  [CAPACIDAD: ALTO]

CONTEXTO
Último paso: documentar el producto terminado de las dos fases y verificar el empaquetado una vez más. Cero features nuevas.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` (§7, §10) referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/datos; solo documentación y verificación final.

PRECONDICIÓN: lint 0 · typecheck 0 · QA integral (17) verde · Docker sirviendo.

OBJETIVO
README final de producto + resumen de estado en `CLAUDE.md` + verificación final de empaquetado (cero pasos manuales).

CONTENIDO DEL README (`README.md`)
1. Qué es el producto (Vértice Automotores — catálogo con CMS).
2. Instalación desde clon limpio:
   cp .env.example .env   # completar DATABASE_URI, PAYLOAD_SECRET, PAYLOAD_ADMIN_EMAIL/PASSWORD, NEXT_PUBLIC_SERVER_URL
   docker compose up -d    # migra + siembra + sirve al primer arranque
   # sitio: http://localhost:3000  ·  admin: http://localhost:3000/admin
   Sin Docker (dev): npm ci && docker compose up postgres -d && npm run generate:types && npm run seed && npm run dev
3. Personalización para el comprador (guía del admin en español): cómo editar textos (globals "Textos del sitio"), cargar/editar vehículos (Catálogo, draft→Publicar), gestionar Home (features/steps/testimonials/faq), ver y exportar leads (Contactos → filtros → Exportar CSV), roles admin/editor, cambiar la contraseña tras el primer login.
4. Estructura del proyecto (frontend + payload + collections + seed), scripts (dev, build, generate:types, seed, test:e2e:*, check:content/tokens, docker).
5. Variables de entorno (tabla §6) y nota de seguridad (ningún secreto con NEXT_PUBLIC_).
6. Verificación (cómo correr las suites; budgets Lighthouse; cross-engine contra Docker).
7. Notas: draft/published + revalidación; media preventivo (no conectado al render); sugerencias fuera de alcance (LazyMotion, fotos reales) documentadas, NO implementadas.

INSTRUCCIONES
1. Escribí `README.md` completo y honesto (refleja el estado REAL verificado en 15–17, incluyendo PENDIENTES si los hay). 2. Verificación final: `docker compose down -v && docker compose up -d` desde limpio → confirmá sitio + admin + datos, cero pasos manuales. 3. Actualizá `CLAUDE.md` §Estado: Fase 2 completa, evidencia (suites, Lighthouse, DoD), pendientes declarados. 4. Commit.

QUÉ NO HACER
- No agregues features ni toques UI/datos. No documentes capacidades no verificadas (honestidad). No `fetch('/api')`; sin `NEXT_PUBLIC_` en secretos.

CRITERIO DE ACEPTACIÓN
- `README.md` cubre instalación (docker compose up desde clon limpio), personalización/admin, envs, scripts, verificación — todo verificado.
- `docker compose down -v && up -d` desde limpio deja el producto migrado+sembrado+sirviendo sin pasos manuales.
- `CLAUDE.md` con el estado final de Fase 2 y evidencia. lint 0; typecheck 0; smoke verde. Commit.

RUNBOOK
- README describe algo no verificado → quitá o marcá PENDIENTE.
- up desde limpio pide paso manual → revisá el entrypoint (migrate+seed) del Prompt 16.
- admin no accesible → confirmá NEXT_PUBLIC_SERVER_URL y puertos del compose.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
Instalación desde clon limpio reproducida; README fiel; `graphify . --update --code-only`; `CLAUDE.md` §Estado final; commit: `Step 039: 039-cierre-producto-readme-final`. Reporte final honesto (qué quedó terminado, qué pendientes declarados).
```
