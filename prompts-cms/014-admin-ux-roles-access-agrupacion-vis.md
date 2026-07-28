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
