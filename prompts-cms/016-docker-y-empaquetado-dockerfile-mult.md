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
