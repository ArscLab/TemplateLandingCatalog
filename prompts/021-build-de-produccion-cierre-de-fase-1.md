Prompt 21/21 — Build de producción + cierre de Fase 1  [CAPACIDAD: ALTO]

CONTEXTO
- Último prompt. QA integral verde (20). Se produce el build de producción, se corre la suite contra ese build, se escribe el README parcial y el resumen para el revisor humano. Este producto va directo al gate.
- Leé CLAUDE.md + ARQUITECTURA.md. Skills: ninguna nueva; graphify `. --update --code-only` al cierre.

PRECONDICIÓN
- QA integral (20) verde.

OBJETIVO
- `next build && next start` sin errores; suite E2E (smoke al menos) contra el build de producción; README parcial (instalación, estructura, qué llega en Fase 2); REVISION.md / resumen para el gate en CLAUDE.md §Estado. Confirmar que NO hay rastros de Fase 2 (Payload/collections) ni páginas _dev en producción.

INSTRUCCIONES
1. `npm run build` — cero errores/warnings bloqueantes. Revisá el output de tamaños (JS home ≤130KB gz, CSS ≤40KB gz); si excede, optimizá.
2. `npm run start` y corré `npm run test:e2e:smoke` (y a11y) contra el server de producción (baseURL prod). Verde.
3. Quitá o excluí del build las páginas _dev (movelas fuera de (frontend) o gating por env; no deben ser accesibles en prod). Verificá que /_dev/* devuelve 404 en prod.
4. Confirmá ausencia de Fase 2: no hay (payload), src/collections, DATABASE_URI/PAYLOAD_SECRET activos (solo comentados en .env.example), ni dependencia de Payload.
5. Escribí README.md parcial:
   - Instalación (`npm install`, fuentes en public/fonts, `.env` desde `.env.example`, `npm run dev`).
   - Scripts disponibles.
   - Estructura de carpetas (resumen).
   - Contrato de contenido (src/content = CMS-Ready) y cómo editar textos.
   - Arnés de verificación (cómo correr cada suite).
   - Qué llega en Fase 2 (Payload + PostgreSQL diseñado desde este código; appendLead→payload.create; galeria→upload; globals/colecciones ya modelados 1:1).
6. Escribí REVISION.md (o CLAUDE.md §Estado) para el revisor humano:
   - Qué está terminado (por IDs/DoD), evidencia (suites verdes, números Lighthouse, screenshots en shots/).
   - Decisiones tomadas (versiones, ubicación tasación, textos de UI no-guion como faqTitulo/"Preguntas frecuentes", cualquier PENDIENTE).
   - Cómo revisar (rutas, temas, flujos de conversión: WhatsApp y formularios).
   - Qué NO se tocó (Fase 2).
7. `graphify . --update --code-only` para actualizar el knowledge graph.
8. Corré la batería final completa una vez más: lint, typecheck, check:tokens, check:content, test:e2e (o smoke), test:a11y, test:lh. Todo verde.
9. Commit final.

QUÉ NO HACER
- Lista blanca: README.md, REVISION.md, ajustes de exclusión de _dev, package.json si falta script, CLAUDE.md.
- PROHIBIDO: dejar páginas _dev accesibles en prod, introducir Payload/collections, bajar budgets, features nuevas, dejar PENDIENTES sin declarar.

CRITERIO DE ACEPTACIÓN
- `next build` limpio; `next start` + smoke/a11y verdes contra prod; _dev inaccesible (404); sin rastros de Fase 2; README.md y REVISION.md completos; graphify actualizado.
- Batería final completa verde. CLAUDE.md §Estado con resumen para el revisor. Commit: `git commit -m "Step 021: build-produccion-cierre-fase1"`.

RUNBOOK
- Build falla por tipo/uso de API server en client → corregí boundaries RSC/client.
- Bundle excede budget → dynamic import, revisá clientización, tamaño de SVG renders.
- _dev accesible en prod → movelas fuera de la ruta o gating por NODE_ENV; confirmá 404.
- graphify no instalado → registrá SKILL FALTANTE y seguí (no bloquea el cierre).
- ANTI-THRASHING: máx 3 intentos; PENDIENTE CRÍTICO documentado si algo resiste.

AUTOVALIDACIÓN Y CIERRE
- Build prod + suite contra prod verdes; _dev fuera; sin Fase 2; README/REVISION listos; graphify actualizado; batería final verde. CLAUDE.md §Estado completo. Commit exacto. Reporte final honesto: estado del DoD, números de Lighthouse, PENDIENTES si los hay, y "listo para gate de revisión humana".
