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
