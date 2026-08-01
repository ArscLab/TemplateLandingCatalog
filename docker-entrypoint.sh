#!/bin/sh
# Bootstrap del contenedor `app` (§7 CDD): esquema por migraciones versionadas,
# seed idempotente (solo en base vacía), luego sirve el standalone de Next.
# `depends_on: postgres (service_healthy)` garantiza que la DB ya acepta conexiones.
set -e

echo "[entrypoint] 1/3 · payload migrate (crea/actualiza el esquema)…"
npx payload migrate

echo "[entrypoint] 2/3 · comprobando si la base ya está sembrada…"
# Cuenta vehículos vía pg (dep transitiva del adapter). Si la tabla no existe o la
# consulta falla, tratamos como base vacía (0) → se siembra.
SEEDED=$(node -e "const{Client}=require('pg');const c=new Client({connectionString:process.env.DATABASE_URI});c.connect().then(()=>c.query('select count(*)::int n from vehiculos')).then(r=>{process.stdout.write(String(r.rows[0].n));return c.end();}).catch(()=>{process.stdout.write('0');});" 2>/dev/null || echo 0)

if [ "$SEEDED" = "0" ] || [ -z "$SEEDED" ]; then
  echo "[entrypoint]        base vacía → sembrando (seed idempotente)…"
  npx tsx src/seed/index.ts
else
  echo "[entrypoint]        ya sembrada (${SEEDED} vehículos) → se omite el seed (no re-siembra)."
fi

echo "[entrypoint] 3/3 · arrancando Next standalone (node server.js)…"
exec node server.js
