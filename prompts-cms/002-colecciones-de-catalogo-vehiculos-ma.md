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
