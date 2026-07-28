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
