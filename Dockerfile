# ─────────────────────────────────────────────────────────────────────────────
# Empaquetado de producción — Next standalone + Payload/PostgreSQL (§7 CDD).
# Multi-stage, usuario non-root, bootstrap: payload migrate → seed idempotente → serve.
# ─────────────────────────────────────────────────────────────────────────────

# 1) deps — dependencias reproducibles (incluye dev: se necesitan para build,
#    y en runtime para el bootstrap `payload migrate` (CLI) + `tsx` (seed)).
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2) build — genera tipos de Payload y el build standalone de Next.
# Next prerromdea (ISR) las rutas RSC que leen Payload → necesita DB + secret SOLO
# durante el build. `DATABASE_URI` apunta a un Postgres ya sembrado (host.docker.internal
# en Docker Desktop) y `PAYLOAD_SECRET` es un valor DE BUILD desechable (no el real):
# ambos viven solo en esta etapa intermedia, descartada por el multi-stage — el runtime
# recibe el secreto real por env_file. `PAYLOAD_PUSH=false` → el build solo lee, no muta.
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG DATABASE_URI
ARG PAYLOAD_SECRET_BUILD=build-time-throwaway-not-the-real-secret
ENV DATABASE_URI=$DATABASE_URI
ENV PAYLOAD_SECRET=$PAYLOAD_SECRET_BUILD
ENV PAYLOAD_PUSH=false
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run generate:types && npm run build

# 3) runtime — imagen final, non-root.
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Producción: el esquema lo crean las migraciones versionadas, no el push del adapter.
ENV PAYLOAD_PUSH=false
ENV PAYLOAD_CONFIG_PATH=src/payload.config.ts
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Servidor standalone (server.js + su runtime .next) + estáticos y public.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# node_modules completos + fuente TS: el bootstrap corre `payload migrate` (CLI) y
# el seed con `tsx` (ambos requieren la fuente y sus dependencias). Se copian al final
# para que reemplacen el node_modules podado que trae el standalone.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/src ./src
COPY --from=build /app/tsconfig.json ./tsconfig.json
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/package.json ./package.json

COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh && chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000

# 127.0.0.1 (no `localhost`): dentro del contenedor `localhost` resuelve a ::1,
# pero el server standalone escucha en IPv4 0.0.0.0 → ::1 daría "connection refused".
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/ || exit 1

CMD ["./docker-entrypoint.sh"]
