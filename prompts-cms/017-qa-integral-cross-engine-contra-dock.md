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
