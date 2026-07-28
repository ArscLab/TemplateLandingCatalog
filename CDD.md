# CDD — CMS Design Document · Fase 2: Payload CMS sobre el código final aprobado

> Producto: **Vértice Automotores** (Blueprint 1 — Catálogo visual para autolotes).
> Fuente de verdad: el **code-digest** del frontend aprobado + el código real del repo.
> Regla rectora: **misma UI, mismo píxel, mismo texto** — solo cambia el origen de los datos
> (de `src/content/*` a Payload/PostgreSQL vía API local en RSC). Cero rediseño.

---

## 0. Ficha técnica de la Fase 2 + inventario cuantificado

| Ítem | Valor |
|---|---|
| Producto | Vértice Automotores — catálogo visual de autos usados |
| Framework base (intacto) | Next.js 16.2.10 · App Router · React 19.2.7 · TypeScript strict |
| CMS | **Payload CMS** (última estable de la línea 3.x, objetivo `3.x` fijado en install) integrado nativo en el mismo proyecto Next |
| Panel admin | `src/app/(payload)/` → ruta `/admin` (ya existe el grupo vacío) |
| Config | `src/payload.config.ts` |
| Colecciones | `src/collections/*.ts` |
| Globals | `src/collections/globals/*.ts` |
| Base de datos | **PostgreSQL 16** vía `@payloadcms/db-postgres` |
| Rich text | **No se usa** (`@payloadcms/richtext-lexical` NO se instala): el contenido del digest es 100% texto plano/estructurado; introducir Lexical cambiaría el render y violaría la no-regresión. Los párrafos legales (`cuerpo: string[]`) se modelan como `array` de `textarea`, no como richText |
| Estrategia de tipos | **`payload-types.ts` generado es la fuente de tipos de la Fase 2.** `src/content/*` se conserva **solo como fixtures de seed** (los `export const` alimentan `src/seed/`); los bloques dejan de importar sus **valores** y reciben props tipadas con `payload-types`. Justificación: evita la doble fuente de verdad tipo-vs-tabla; los tipos del digest y los generados son estructuralmente equivalentes (validado por `check:content`) |
| Idioma del admin | Español (`es`), sin i18n de contenido (locales) — el producto es monolingüe |
| **Colecciones** | **11** (`users`, `media`, `leads`, `vehiculos`, `marcas`, `features`, `steps`, `testimonials`, `faq`, `searchRangosAnio`, `searchRangosPrecio`) |
| **Globals** | **10** (`site`, `nav`, `announcement`, `hero`, `legal`, `trustBar`, `sectionHeadings`, `formCopy`, `uiLabels`, `errorPages`) |
| **Campos de contenido totales** | **≈185** (excluye campos auth de `users` y campos autogenerados de `upload`/timestamps) |
| **Seeds** | **1** admin user · **9** globals · **42** registros de colección (12 vehículos, 8 marcas, 4 features, 3 steps, 3 testimonials, 5 faq, 4 rangos año, 3 rangos precio) · **0** leads |
| **Secciones/archivos a migrar** | **20** (11 bloques que importan content + 9 rutas/archivos: home, `/vehiculos`, `/vehiculos/[slug]`, `/gracias`, `/privacidad`, `/terminos`, `layout`, `sitemap`, `opengraph-image`) |
| **Server Actions a migrar** | **2** (`submitContacto`, `submitTasacion` en `src/lib/actions/leads.ts`) |
| **Variables de entorno nuevas** | **4** (`DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_ADMIN_EMAIL`, `PAYLOAD_ADMIN_PASSWORD`) + `NEXT_PUBLIC_SERVER_URL` |

---

## 1. Mapeo `src/content` → Payload (tabla maestra)

Convención transversal: cada colección de contenido repetible lleva `order` (`number`, admin.step 1) para el orden manual en el sitio, y `status` (`select` draft/published, `defaultValue: 'published'`) con **draft-published** de Payload activado (`versions: { drafts: true }`). El frontend consulta siempre `where: { status: { equals: 'published' } }`. Access `read`: **público** para todo el contenido; `create/update/delete`: **solo autenticado**. Excepción total: `leads` y `users` (abajo).

### 1.1 Global `site` ← `src/content/site.ts` (`Site` + metas SEO)

Interfaz origen:
```ts
type Site = { nombre; claim; whatsappNumero; whatsappMensajeBase; email; telefono; direccion; horarios; redes: Array<{nombre;url}> }
```

| Campo | Tipo Payload | required | Notas / admin.description (es) |
|---|---|---|---|
| nombre | text | ✓ | "Nombre comercial del sitio" |
| claim | text | ✓ | "Claim / tagline" |
| whatsappNumero | text | ✓ | "Número WhatsApp con código país, solo dígitos" (validate: `/^\d{8,15}$/`) |
| whatsappMensajeBase | textarea | ✓ | "Plantilla del mensaje. Usa `{modelo}` y `{id}` como marcadores" |
| email | text | ✓ | validate email |
| telefono | text | ✓ | |
| direccion | text | ✓ | |
| horarios | text | ✓ | |
| redes | array `{nombre:text, url:text}` | — | "Redes sociales (vacío por defecto)" |
| **seo** (group) | group | ✓ | Agrupa metadata/OG |
| seo.ogClaim | text | ✓ | TXT-121 |
| seo.metaHomeTitulo / metaHomeDescripcion | text / textarea | ✓ | TXT-110 / TXT-111 |
| seo.metaCatalogoTitulo / metaCatalogoDescripcion | text / textarea | ✓ | TXT-112 / TXT-113 |
| seo.metaDetalleTitulo | text | ✓ | Patrón con `{modelo} {anio}` — la interpolación queda en el RSC (`metaDetalleTitulo` deja de ser función y pasa a string con tokens) |
| seo.metaDetalleDescripcion | textarea | ✓ | Patrón con `{modelo} {anio} {km} {transmision}` |
| seo.metaGraciasTitulo / metaGraciasDescripcion | text / text | ✓ | TXT-116 / TXT-117 |
| seo.metaPrivacidadTitulo / metaTerminosTitulo | text / text | ✓ | TXT-118 / TXT-119 |

Seed: valores literales de `site`, `ogClaim`, `metaHomeTitulo`… (los patrones `metaDetalle*` se guardan con tokens `{modelo}`/`{anio}`/`{km}`/`{transmision}` — ver §4 revalidación de patrones).

### 1.2 Global `nav` ← `src/content/nav.ts` (`Nav`)

| Campo | Tipo | required | Notas |
|---|---|---|---|
| items | array `{label:text, href:text}` | ✓ | 5 ítems del menú |
| legales | array `{label:text, href:text}` | ✓ | 2 ítems legales |
| ctaWhatsapp | text | ✓ | TXT-007 "Consultar" |

Seed: `nav.items`, `nav.legales`, `nav.ctaWhatsapp` byte a byte.

### 1.3 Global `announcement` ← `src/content/announcement.ts`

| Campo | Tipo | required | Notas |
|---|---|---|---|
| activo | checkbox | ✓ | defaultValue true — "Mostrar la barra de anuncio" |
| texto | text | ✓ | TXT-001 |

### 1.4 Global `hero` ← `src/content/hero.ts` (`Hero` + `quickSearchLabels`)

| Campo | Tipo | required | Notas |
|---|---|---|---|
| badge | text | ✓ | TXT-001 |
| headline | text | ✓ | TXT-002 |
| subheadline | textarea | ✓ | TXT-003 |
| ctaPrimario | text | ✓ | TXT-004 |
| ctaSecundario | text | ✓ | TXT-005 |
| vehiculoDestacado | relationship → `vehiculos` | ✓ | Reemplaza `vehiculoDestacadoSlug`. Seed apunta al vehículo slug `toyota-corolla-2021` |
| **quickSearch** (group) | group | ✓ | Labels del CMP-14 |
| quickSearch.marca / anio / precio / boton | text ×4 | ✓ | TXT-008/009/009b/006 |
| quickSearch.marcaPlaceholder / anioPlaceholder / precioPlaceholder | text ×3 | ✓ | TXT-009c/d/e |

Nota: los **rangos** de QuickSearch NO viven aquí (son colecciones propias, §1.11).

### 1.5 Global `legal` ← `src/content/legal.ts` (`Legal`)

| Campo | Tipo | required | Notas |
|---|---|---|---|
| actualizadoLabel | text | ✓ | `legalActualizadoLabel` "Última actualización" |
| **privacidad** (group) | group | ✓ | |
| privacidad.titulo | text | ✓ | TXT-150 |
| privacidad.actualizado | text | ✓ | Fecha ISO `2026-06-01` (text, no date: es un valor exacto renderizado literal) |
| privacidad.cuerpo | array `{parrafo:textarea}` | ✓ | `cuerpo: string[]` → 1 párrafo (TXT-151). Array para permitir N párrafos |
| **terminos** (group) | group | ✓ | Igual estructura (titulo TXT-152, actualizado, cuerpo TXT-153) |

### 1.5b Global `trustBar` ← `src/content/stats.ts` (`Stats`)

> Nota de auditoría: `stats.ts` figura en el digest (`Stats`, consumido por `TrustBar.tsx`) pero no traía módulo de content con nombre "stats" en el índice narrativo; se modela aquí 1:1, sin inventar campos.

| Campo | Tipo | required | Notas |
|---|---|---|---|
| items | array `{valor:number, sufijo:text, etiqueta:text}` | ✓ | 4 stats. `sufijo` opcional (algunos vacíos, p. ej. "12 años") |

Seed (`stats.items`): `{300,"+","autos vendidos"}` (TXT-010), `{12,"","años en el mercado"}` (TXT-011), `{100,"%","unidades verificadas"}` (TXT-012), `{4.9,"","calificación de clientes"}` (TXT-013).

### 1.6 Global `sectionHeadings` ← encabezados sueltos de secciones

Títulos/subtítulos de sección que en el código son `export const` sueltos (no repetibles). Todos `text`/`textarea`, `required`, agrupados en el admin bajo "Encabezados de sección".

| Campo | Origen | ID |
|---|---|---|
| featuresTitulo | features.ts | TXT-040 |
| stepsTitulo | steps.ts (`steps.titulo`) | TXT-030 |
| testimonialsTitulo | testimonials.ts | SEC-06 |
| faqTitulo | faq.ts | — |
| catalogoDestacadoTitulo / catalogoDestacadoLink / catalogoDestacadoVacio | vehiculos.ts | TXT-020/021/022 |
| catalogoTitulo | vehiculos.ts | TXT-090 |
| relacionadosTitulo | vehiculos.ts | TXT-099b |
| contactoCtaTitulo / contactoCtaSubtitulo / contactoCtaAlternativa | leads.ts | TXT-070/071/072 |
| tasacionTitulo / tasacionSubtitulo | leads.ts | TXT-133 / copy modal |

### 1.7 Global `formCopy` ← labels/placeholders/errores/botones de formularios ← `src/content/leads.ts`

Todo el copy visible de FRM-01/FRM-02 y `/gracias`. `text`/`textarea`, `required`. Agrupado en admin bajo "Formularios".

| Campo | ID | Campo | ID |
|---|---|---|---|
| frmLabelNombre | TXT-073 | frmErrRequerido | TXT-083 |
| frmLabelTelefono | TXT-075 | frmErrPrivacidad | TXT-083b |
| frmLabelEmail | TXT-077 | frmErrAnio | TXT-083c |
| frmLabelMensaje | TXT-079 | frmErrKm | TXT-083d |
| frmLabelPrivacidad | TXT-085 | frmErrorBanner | TXT-084 |
| frmBotonContacto | TXT-089 | frmBotonEnviando | TXT-086 |
| frmPhNombre | TXT-074 | frmTriggerTasacion | TXT-133 |
| frmPhTelefono | TXT-076 | frmLabelMarcaAuto / frmPhMarcaAuto | TXT-087/088 |
| frmPhEmail | TXT-078 | frmLabelModeloAuto / frmPhModeloAuto | TXT-089a/089b |
| frmErrNombre | TXT-080 | frmLabelAnioAuto / frmPhAnioAuto | TXT-089c |
| frmErrTelefono | TXT-081 | frmLabelKmAuto / frmPhKmAuto | TXT-089d |
| frmErrEmail | TXT-082 | frmBotonTasacion | TXT-089e |
| graciasTitulo | TXT-107 | graciasTexto / graciasCta | TXT-108/109 |

Nota crítica de no-regresión: estos textos alimentan también los **mensajes de validación server-side** (la Server Action los usa hoy importando de `content/leads`). En Fase 2 la Server Action los leerá vía `getPayload().findGlobal({ slug: 'formCopy' })` — mismos strings, misma UX (ver §4.5).

### 1.8 Global `uiLabels` ← etiquetas de enums, filtros, spec, orden ← `vehiculos.ts`

| Campo | Tipo | Origen |
|---|---|---|
| catalogoContador | text | `catalogoContador` patrón `{n} vehículos disponibles` (token `{n}` interpolado en RSC) — TXT-091 |
| catalogoOrdenLabel | text | TXT-092 |
| catalogoFiltroVacio | textarea | TXT-093 |
| catalogoLimpiarFiltros | text | TXT-093b |
| catalogoChipTodos / catalogoChipDisponibles | text ×2 | chips destacado |
| **filtroLabels** (group) | group `{marca, estado, transmision}` text | `catalogoFiltroLabels` |
| **estadoLabels** (group) | group `{disponible, reservado, vendido}` text | TXT-099c/d/e |
| **transmisionLabels** (group) | group `{automatica, manual}` text | TXT-099g/h |
| specLabelMarca / specLabelAnio / specLabelKilometraje / specLabelTransmision | text ×4 | TXT-095/099f |
| detalleCtaWhatsapp / detalleCtaVendido | text ×2 | TXT-098/099 |
| ordenOpciones | array `{value:text(readOnly), label:text}` | `catalogoOrdenOpciones` — **`value` es readOnly** (mapea a `filterVehiculos()`; editar rompería el orden). Solo `label` editable |

### 1.9 Global `errorPages` ← `src/content/errors.ts`

| Campo | Tipo | Origen |
|---|---|---|
| notFoundTitulo | text | TXT-105 |
| notFoundTexto | textarea | TXT-106 |
| errorBoundaryTexto | textarea | TXT-100 |
| volverAlInicio | text | TXT-100b |

Nota: `error.tsx` es un Client Component (error boundary). No puede llamar `getPayload`. Estrategia: el texto `errorBoundaryTexto` + `volverAlInicio` se resuelven en el **layout servidor** y se pasan como prop/`children`, o se dejan como los únicos 2 strings que permanecen en `src/content/errors.ts` (fixture) para el boundary del cliente. **Decisión: se mantienen en `errors.ts` como fixture** y se siembran igualmente en `errorPages` para consistencia del admin; el `not-found.tsx` (server) sí consume Payload. Documentado como excepción técnica en §4.6.

### 1.10 Colección `vehiculos` ← `src/content/vehiculos.ts` (`Vehiculo[]`)

Interfaz origen: `Vehiculo` + subtipo `Galeria`.

| Campo | Tipo Payload | required | Validación / Notas |
|---|---|---|---|
| codigo | text | ✓ | `id` de negocio (`v-001`). Usado en el mensaje WhatsApp `ID {id}`. `unique: true`, readOnly tras crear |
| slug | text | ✓ | `unique: true`, index. Clave natural para seed/relaciones/rutas |
| marca | relationship → `marcas` | ✓ | Reemplaza el string `marca`. Seed resuelve por `marcas.codigo` (`toyota`…) |
| modelo | text | ✓ | |
| anio | number | ✓ | min 1990, max 2100, step 1 |
| precio | number | ✓ | min 0 |
| kilometraje | number | ✓ | min 0 |
| transmision | select | ✓ | opciones: `manual`, `automatica` |
| estado | select | ✓ | opciones: `disponible`, `reservado`, `vendido`; defaultValue `disponible` |
| combustible | select | ✓ | opciones: `nafta`, `diesel`, `hibrido`, `electrico` |
| descripcion | textarea | ✓ | TXT-096 |
| galeria | array | ✓ | minRows 1. Subcampos ↓ |
| galeria.seed | text | ✓ | seed del render por código (assets deterministas) |
| galeria.carroceria | select | ✓ | `sedan`, `suv`, `hatchback`, `pickup`, `coupe` |
| galeria.color | text | ✓ | hex del auto — **excepción documentada**: es un dato de contenido (color de la unidad), no un token de UI; validate `/^#[0-9A-Fa-f]{6}$/` |
| galeria.alt | text | ✓ | TXT-094 |
| destacado | checkbox | ✓ | defaultValue false. El home consulta `where: { destacado: { equals: true } }` |
| fechaPublicado | date (o text ISO) | ✓ | `date` con `admin.date.displayFormat`. Orden por defecto del catálogo secundario |

`status`/`order`: se agregan `status` (draft/published) y `order` (number) por convención transversal. Access read público (solo published). Seed: 12 vehículos del digest, 1:1 (incluye `destacado`, galería de 3 fotos cada uno).

### 1.11 Colecciones auxiliares (repetibles con `order` + `status`)

| Colección | Origen | Campos (custom) | Seed |
|---|---|---|---|
| `marcas` | marcas.ts `Marca[]` | codigo (=`id`, unique), nombre, logoSeed | 8 marcas |
| `features` | features.ts `Feature[]` | codigo (=`id`), icono (text, nombre lucide), titulo, texto | 4 |
| `steps` | steps.ts `Steps.items` | numero (number), icono, titulo, texto | 3 (el `steps.titulo` va a `sectionHeadings`) |
| `testimonials` | testimonials.ts `Testimonial[]` | codigo (=`id`), nombre, ubicacion, texto, avatarSeed, rating (number 1–5) | 3 |
| `faq` | faq.ts `FAQ[]` | codigo (=`id`), pregunta, respuesta (textarea) | 5 |
| `searchRangosAnio` | hero.ts `quickSearchAnioRangos` | value (unique, readOnly), label, anioMin (number, opcional), anioMax (number, opcional) | 4 |
| `searchRangosPrecio` | hero.ts `quickSearchPrecioRangos` | value (unique, readOnly), label, precioMin (number, opcional), precioMax (number, opcional) | 3 |

`icono` en `features`/`steps`: `text` (no upload) — el valor es el nombre del icono `lucide-react` (`RefreshCw`, `Search`…); el componente lo mapea por nombre como hoy. `admin.description`: "Nombre exacto del icono de lucide-react".

### 1.12 Colección `users` (auth de Payload) — obligatoria

`auth: true`. Campos auth: `email`, `password` (gestionados por Payload). Campos custom:

| Campo | Tipo | required | Notas |
|---|---|---|---|
| name | text | ✓ | Nombre visible del usuario |
| role | select | ✓ | opciones `admin`, `editor`; defaultValue `editor` |

**Matriz de permisos:**

| Recurso | `admin` | `editor` |
|---|---|---|
| Contenido (vehiculos, marcas, features, steps, testimonials, faq, rangos, globals) | crear/editar/borrar/publicar | crear/editar/publicar (sin borrar) |
| `leads` | leer/editar estado/borrar/export CSV | leer/editar estado/export CSV (sin borrar) |
| `media` | full | crear/leer/editar |
| `users` | full (gestiona usuarios) | solo su propio perfil (`update` self) |

Access `read` de `users`: solo autenticado (nunca API pública).

### 1.13 Colección `leads` — obligatoria (persistencia de formularios)

Campos según la Server Action actual (`Lead` + honeypot descartado + campos de gestión):

| Campo | Tipo | required | Notas |
|---|---|---|---|
| formType | select | ✓ | opciones `contacto`, `tasacion` (mapea `form_type`) |
| nombre | text | ✓ | |
| telefono | text | ✓ | |
| email | text | — | opcional (contacto) |
| mensaje | textarea | — | contacto |
| vehiculoInteres | text | — | slug/modelo de interés (contacto) |
| marcaAuto | text | — | tasación |
| modeloAuto | text | — | tasación |
| anioAuto | number | — | tasación |
| kmAuto | number | — | tasación |
| privacidad | checkbox | ✓ | consentimiento |
| userAgent | text | — | metadato |
| status | select | ✓ | **nuevo** — `nuevo`, `contactado`, `descartado`; defaultValue `nuevo` |
| createdAt | — | auto | `timestamps: true` de Payload (no se declara campo manual) |

Access: **read/create/update SOLO autenticado**; `create` server-side vía Server Action con `overrideAccess: true` (el visitante anónimo no está autenticado pero debe poder enviar — la Action usa la Local API con override, nunca expone create público en la API REST). `delete`: solo `admin`. **La API pública nunca expone `leads`.** Export CSV: vista custom / botón en el admin (§5).

### 1.14 Colección `media` — uploads (opcional-preventiva)

El digest **no usa imágenes subidas** (las galerías son render por `seed`/color determinista). Se crea `media` igualmente para dar al comprador la opción de subir fotos reales sin tocar código en el futuro, **sin conectarla a ningún render de Fase 1** (cero cambio visual).

| Campo | Tipo | required | Notas |
|---|---|---|---|
| alt | text | ✓ | obligatorio para a11y |
| (upload) | — | — | `mimeTypes: ['image/jpeg','image/png','image/webp']`, **sin SVG**; `filesize` máx 4 MB; sizes responsive opcionales |

Seed: vacío (0 registros).

---

## 2. `payload.config.ts` y estructura de archivos

```
src/
  payload.config.ts            ← config raíz (adaptador, colecciones, globals, admin)
  collections/
    Users.ts
    Media.ts
    Leads.ts
    Vehiculos.ts
    Marcas.ts
    Features.ts
    Steps.ts
    Testimonials.ts
    Faq.ts
    SearchRangosAnio.ts
    SearchRangosPrecio.ts
    globals/
      Site.ts
      Nav.ts
      Announcement.ts
      Hero.ts
      Legal.ts
      SectionHeadings.ts
      FormCopy.ts
      UiLabels.ts
      ErrorPages.ts
  app/
    (payload)/                 ← panel autogenerado (ya existe el grupo)
      admin/[[...segments]]/page.tsx  + layout   (generados por Payload)
      api/[...slug]/route.ts                       (REST/GraphQL de Payload)
    (frontend)/                ← intacto salvo migración de imports
  seed/
    index.ts                   ← npm run seed
  payload-types.ts             ← generado (npm run generate:types)
```

`payload.config.ts` (especificación):
- `db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI } })`
- `secret: process.env.PAYLOAD_SECRET`
- `collections: [Users, Media, Leads, Vehiculos, Marcas, Features, Steps, Testimonials, Faq, SearchRangosAnio, SearchRangosPrecio]`
- `globals: [Site, Nav, Announcement, Hero, Legal, SectionHeadings, FormCopy, UiLabels, ErrorPages]`
- `admin: { user: 'users', meta: { titleSuffix: '— Vértice Automotores' } }` + branding mínimo
- `i18n: { supportedLanguages: { es }, fallbackLanguage: 'es' }` (admin en español; sin locales de contenido)
- `typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') }`
- `editor`: **no** se configura Lexical (no hay campos richText)
- `sharp` importado para `media` (resize); si no se instala, `media` sin sizes.

Scripts nuevos en `package.json` (no rompen los existentes):
```
"generate:types": "payload generate:types",
"seed": "tsx src/seed/index.ts",
"payload": "payload"
```

Aislamiento `(frontend)`/`(payload)`: el `layout.tsx` de `(frontend)` (fuente única de `<html>`/tema/fuentes) **no** envuelve `(payload)`; Payload trae su propio layout dentro del grupo `(payload)`. Se verifica que ninguna clase/token del sitio se filtre al admin y viceversa (regla ARQUITECTURA §1).

---

## 3. Plan de seeds (`src/seed/index.ts`, `npm run seed`)

**Orden de inserción (dependencias primero):**
1. `users` — admin inicial (idempotente: si ya existe el email, no recrea).
2. Globals — `site`, `nav`, `announcement`, `legal`, `sectionHeadings`, `formCopy`, `uiLabels`, `errorPages` (todos independientes).
3. `marcas` (8) — antes que vehículos (relación).
4. `vehiculos` (12) — resuelve `marca` por `marcas.codigo`.
5. Global `hero` — **después** de vehículos (relación `vehiculoDestacado` → slug `toyota-corolla-2021`).
6. `features` (4), `steps` (3), `testimonials` (3), `faq` (5), `searchRangosAnio` (4), `searchRangosPrecio` (3).
7. **`leads`: nunca se siembra.**

**Idempotencia:** upsert por clave natural — `slug` (vehiculos), `codigo` (marcas/features/testimonials/faq), `value` (rangos), email (users), y `updateGlobal` para globals (siempre upsert por naturaleza). Alternativa documentada: bandera `--fresh` que trunca las tablas de contenido (no `users`/`leads`) antes de sembrar. Default sin `--fresh`: upsert.

**Credenciales admin:** desde `PAYLOAD_ADMIN_EMAIL` / `PAYLOAD_ADMIN_PASSWORD` (env). El README instruye cambiar la contraseña tras el primer login.

**Mapa valor→seed:** cada seed lee directamente los `export const` de `src/content/*` (que se conservan como fixtures). Ej.: `seedVehiculos` importa `{ vehiculos } from '@/content/vehiculos'` y mapea 1:1; `seedFormCopy` importa los `frm*`/`gracias*` de `@/content/leads`. Ver `seeds-map.json` (apéndice).

**Criterio de aceptación:** tras `npm run seed`, `npm run check:content` (los mismos TXT de Fase 1) pasa **contra el render servido por Payload** (no contra `src/content`). Es el gate de fidelidad byte a byte.

---

## 4. Plan de migración del frontend (sección por sección)

Regla común: **la consulta a Payload se hace en el componente servidor de ruta** (la `page.tsx` RSC o el `layout.tsx`), que pasa props hacia abajo. Los bloques (`Hero`, `FeaturedCatalog`…) **mantienen su shape de props idéntico** y dejan de importar valores de `src/content` (siguen importando tipos desde `payload-types` si los necesitan). Ningún componente hoja consulta. **Nunca `fetch('/api/...')`** — siempre `const payload = await getPayload({ config })` + `payload.find` / `payload.findGlobal`.

| Archivo (hoy importa) | Consulta Payload que lo alimenta | Dónde se consulta | Props (sin cambio de shape) |
|---|---|---|---|
| `(frontend)/layout.tsx` (nav, footer, announcement, site) | `findGlobal('nav')`, `findGlobal('announcement')`, `findGlobal('site')` | layout RSC | mismos objetos a `NavShell`/`FooterShell`/announcement bar |
| `blocks/Hero.tsx` (hero, announcement) | `findGlobal('hero')` + `find('vehiculos', {where:{slug: heroDestacadoSlug}})` + rangos | home `page.tsx` | `hero`, `vehiculoDestacado`, `quickSearchLabels`, rangos |
| `ui/QuickSearch.tsx` (rangos, labels) | `find('searchRangosAnio', {sort:'order'})`, `find('searchRangosPrecio', {sort:'order'})`, `find('marcas')` | home `page.tsx` (props) | `anioRangos`, `precioRangos`, `marcas`, `labels` |
| `blocks/TrustBar.tsx` (stats) | `findGlobal('trustBar')` (ver ficha §1.5b) | home `page.tsx` | `stats.items` |
| `blocks/FeaturedCatalog.tsx` (vehiculos, marcas) | `find('vehiculos', {where:{destacado:{equals:true}, status:published}, sort:'order'})`, `find('marcas')` | home `page.tsx` | lista de destacados + marcas para chips |
| `blocks/HowItWorks.tsx` (steps) | `find('steps', {sort:'order'})` + `findGlobal('sectionHeadings')` (titulo) | home `page.tsx` | `steps`, `titulo` |
| `blocks/Differentiators.tsx` (features) | `find('features', {sort:'order'})` + heading | home `page.tsx` | `features`, `featuresTitulo` |
| `blocks/Testimonials.tsx` (testimonials) | `find('testimonials', {sort:'order'})` + heading | home `page.tsx` | `testimonials`, `titulo` |
| `blocks/Faq.tsx` (faq) | `find('faq', {sort:'order'})` + heading | home `page.tsx` | `faq`, `titulo` |
| `blocks/ContactCta.tsx` (leads copy, site) | `findGlobal('sectionHeadings')`, `findGlobal('formCopy')`, `findGlobal('site')` | home `page.tsx` | copy CTA + WhatsApp |
| `blocks/ContactForm.tsx` (leads copy) | copy desde `formCopy` (prop) | home `page.tsx` → prop | labels/placeholders/errores |
| `blocks/TasacionForm.tsx` (leads copy) | copy desde `formCopy` (prop) | home `page.tsx` → prop | labels/placeholders/errores |
| `(frontend)/vehiculos/page.tsx` (vehiculos, labels, orden) | `find('vehiculos', {where:{status:published}, sort})` + `findGlobal('uiLabels')` + `find('marcas')` | ruta RSC | lista + filtros + labels |
| `(frontend)/vehiculos/[slug]/page.tsx` (vehiculo, labels, site) | `find('vehiculos',{where:{slug}})`, `findGlobal('uiLabels')`, `findGlobal('site')` | ruta RSC | vehículo + spec labels + WhatsApp |
| `blocks/Related.tsx` (relacionadosTitulo) | `find('vehiculos', {where: mismaMarca/estado, limit})` + heading | `[slug]/page.tsx` | relacionados + titulo |
| `(frontend)/gracias/page.tsx` (gracias copy) | `findGlobal('formCopy')` | ruta RSC | titulo/texto/cta |
| `(frontend)/privacidad` · `/terminos` | `findGlobal('legal')` | ruta RSC | sección legal |
| `not-found.tsx` (errors) | `findGlobal('errorPages')` | ruta RSC | notFound copy |
| `error.tsx` (errorBoundary) | **fixture `src/content/errors.ts`** (client boundary, sin getPayload) | — | ver §4.6 |
| `sitemap.ts` / `opengraph-image.tsx` / metadata `generateMetadata` | `find('vehiculos')`, `findGlobal('site')` (metas SEO) | server | URLs + metas |

> **Nota (stats → trustBar):** `src/content/stats.ts` (`Stats`, consumido por `TrustBar`) se modela como Global **`trustBar`** — ficha completa en §1.5b, ya contabilizado en §0 (10 globals, ≈185 campos) y en `collections.json`. Detectado en la auditoría (§11, chequeo 1); replica `stats.ts` 1:1, sin campos inventados.

**Revalidación (ISR + on-demand):**
- Todas las rutas de `(frontend)`: `export const revalidate = 300` (5 min) como piso ISR.
- On-demand: hook `afterChange`/`afterDelete` en cada colección/global que llama `revalidatePath`. Mapa: `vehiculos`/`marcas` → `revalidatePath('/')` + `revalidatePath('/vehiculos')` + `revalidatePath('/vehiculos/[slug]','page')`; globals de home (`hero`,`trustBar`,`sectionHeadings`,`announcement`,`nav`,`site`,`formCopy`) → `revalidatePath('/', 'layout')`; `legal` → `/privacidad` + `/terminos`; `formCopy` → `/` + `/gracias`. Solo se revalida al **publicar** (status published), no en draft.
- `vehiculoDestacado` (hero) y relacionados: revalidan `/` al publicar el vehículo referenciado.

**Estados vacíos / error de DB:** se preservan los fallbacks de Fase 1 exactos — `catalogoDestacadoVacio` (TXT-022) si `vehiculos` destacados = 0; `catalogoFiltroVacio` (TXT-093) si filtro sin resultados. Ante error de conexión Postgres, el RSC captura y renderiza el mismo fallback vacío (nunca stack trace); `error.tsx` cubre el resto con `errorBoundaryTexto`.

### 4.5 Migración de Server Actions (`src/lib/actions/leads.ts`)

- `submitContacto` y `submitTasacion` **conservan**: honeypot (`website`), esquemas zod (validación server, idéntica), mapeo de errores por campo, `redirect('/gracias?tipo=...')`, y el disparo de `lead_submit` en `/gracias` vía `LeadTracker` (sin cambio).
- **Único cambio:** `appendLead()` deja de escribir `data/leads.jsonl` y pasa a:
  ```ts
  const payload = await getPayload({ config })
  await payload.create({ collection: 'leads', data: { ...lead, formType: lead.form_type, status: 'nuevo' }, overrideAccess: true })
  ```
- Los mensajes de error (`frmErr*`, `frmErrorBanner`) hoy importados de `content/leads`: pasan a leerse de `findGlobal('formCopy')` dentro de la Action (o se mantienen como fixture importado — **decisión: se mantienen importados de `content/leads` como fixture**, porque son constantes de validación server-only, no cambian por edición del comprador, y evitan un `findGlobal` por submit; la copia visible del form sí viene de Payload). Documentado: los strings del fixture y los seeds de `formCopy` son el mismo valor (verificado por `check:content`).
- `LEADS_FILE` deja de usarse (se elimina de `.env.example`).

### 4.6 Excepción `error.tsx` (client boundary)

`error.tsx` es `'use client'` (requerido por Next para error boundaries) y no puede llamar la Local API. Sus 2 strings (`errorBoundaryTexto`, `volverAlInicio`) permanecen en `src/content/errors.ts` como fixture. Se siembran en `errorPages` para que el admin los muestre (coherencia), con nota en el admin.description: "Editable solo por despliegue (pantalla de error del cliente)". No es regresión: mismo texto renderizado.

---

## 5. Admin UX (es-ES)

- **Idioma:** admin en español; todos los `label`/`admin.description` en español.
- **Agrupación del sidebar** (`admin.group`):
  - *Catálogo:* `vehiculos`, `marcas`, `searchRangosAnio`, `searchRangosPrecio`.
  - *Home:* `features`, `steps`, `testimonials`, `faq`.
  - *Textos del sitio:* globals `site`, `nav`, `announcement`, `hero`, `trustBar`, `legal`, `sectionHeadings`, `formCopy`, `uiLabels`, `errorPages`.
  - *Contactos:* `leads`.
  - *Sistema:* `users`, `media`.
- **`defaultColumns`:** `vehiculos` → `modelo, marca, anio, precio, estado, destacado, status`; `leads` → `formType, nombre, telefono, status, createdAt`; `testimonials` → `nombre, ubicacion, rating`.
- **Vista de leads:** filtros por `formType`, `status`, rango de `createdAt` (columnas ordenables + `admin.listSearchableFields`). **Export CSV:** botón custom en la vista lista (`admin.components.beforeListTable`) que consulta `leads` con los filtros activos y descarga CSV (columnas: formType, nombre, telefono, email, mensaje, marcaAuto, modeloAuto, anioAuto, kmAuto, status, createdAt); solo visible para usuarios autenticados. Alternativa mínima si el custom component se complica: endpoint `/admin` protegido que emite CSV — nunca ruta pública.
- **Campos condicionales:** en `leads`, los campos de tasación (`marcaAuto`, `modeloAuto`, `anioAuto`, `kmAuto`) usan `admin.condition: (data) => data.formType === 'tasacion'`; los de contacto (`mensaje`, `vehiculoInteres`) `=== 'contacto'`.
- **Draft → published:** colecciones de contenido con `versions.drafts`; el editor guarda borrador, previsualiza y **publica**; el sitio público solo lee `status: published`. Al publicar, el hook `afterChange` revalida las rutas afectadas (§4) → el cambio aparece en ≤ el TTL de ISR (inmediato con `revalidatePath`).
- **Branding:** `titleSuffix: '— Vértice Automotores'`, favicon/logo del admin opcional (no obligatorio).

---

## 6. Variables de entorno

| Variable | Propósito | Valor en `.env.example` | Quién la usa | `NEXT_PUBLIC_` |
|---|---|---|---|---|
| `DATABASE_URI` | Conexión PostgreSQL | `postgres://vertice:vertice@localhost:5432/vertice` | `payload.config` (db adapter) | **NO** |
| `PAYLOAD_SECRET` | Firma de tokens/cookies de Payload | `change-me-32-chars-min-secret` | `payload.config` | **NO** |
| `PAYLOAD_ADMIN_EMAIL` | Email del admin sembrado | `admin@verticeautomotores.com` | `src/seed` | **NO** |
| `PAYLOAD_ADMIN_PASSWORD` | Password inicial del admin (cambiar tras 1er login) | `ChangeMe123!` | `src/seed` | **NO** |
| `NEXT_PUBLIC_SERVER_URL` | URL base pública (canonical, OG, sitemap) | `http://localhost:3000` | `sitemap`, metadata, OG | SÍ (no secreto) |
| `NEXT_PUBLIC_SITE_URL` | (si ya existe en Fase 1) alias de URL pública | `http://localhost:3000` | metadata Fase 1 | SÍ (no secreto) |
| `ANALYTICS_ID` | (si el producto lo usa) id de analítica | vacío | `lib/analytics` | según Fase 1 |

`LEADS_FILE` **se elimina** (persistencia ahora en Postgres). Ningún secreto lleva `NEXT_PUBLIC_`.

---

## 7. Empaquetado de producción

**`docker-compose.yml`** — dos servicios:
- `postgres`: imagen `postgres:16-alpine`, volumen `pgdata`, `healthcheck: pg_isready`, env `POSTGRES_USER/PASSWORD/DB` alineados con `DATABASE_URI`.
- `app`: build **multi-stage** de Next standalone (`output: 'standalone'`), usuario **no-root**, `healthcheck` a `/` (o `/admin`), `depends_on: postgres (healthy)`. Al primer arranque: `payload migrate` (crea el esquema) **+** `npm run seed` (documentado como comando de bootstrap idempotente; el seed no re-siembra si ya hay datos).
- `.dockerignore`: `node_modules`, `.next`, `.lighthouseci`, `data`, `.git`, `*.md` de trabajo.

**Migraciones:** se adopta `payload migrate` (migraciones versionadas en `src/migrations/`, generadas con `payload migrate:create`) en producción; en dev, `push: true` del adaptador Postgres para iteración rápida. El primer arranque Docker corre `payload migrate` antes de `next start`.

**Instalación desde clon limpio (lo documenta el README):**
```
cp .env.example .env      # completar DATABASE_URI, PAYLOAD_SECRET, credenciales admin
docker compose up -d      # levanta postgres + app; migra + siembra al primer arranque
# admin en http://localhost:3000/admin  ·  sitio en http://localhost:3000
```
Sin Docker (dev): `npm ci && npm run generate:types && npm run seed && npm run dev`.

**Gate de dependencias:** `npm audit --production` sin vulnerabilidades **críticas** (bloqueante); altas se documentan.

---

## 8. Verificación de la Fase 2 (extiende el arnés existente)

La suite completa de Fase 1 (lint 0, typecheck 0, `check:tokens`, `check:content`, a11y 27, smoke 60, cross-engine, Lighthouse budgets §10) **debe seguir 100% verde tras cada paso** — no se degrada. Se agregan:

- **`check:content` re-apuntado:** corre contra el HTML servido por Payload (post-seed), no contra `src/content`. Es el gate de fidelidad byte a byte.
- **E2E CMS (nuevo `e2e/cms.spec.ts`):** login admin → editar un texto (p. ej. `hero.headline`) → publicar → recargar el sitio → el sitio refleja el cambio; luego revertir.
- **E2E leads (`e2e/leads-admin.spec.ts`):** enviar `ContactForm` y `TasacionForm` → aparecen en `/admin` colección `leads` con `status: nuevo` → export CSV descarga con las filas.
- **E2E draft/published:** un vehículo en `draft` NO aparece en `/vehiculos`; al publicar, aparece.
- **Cross-engine final contra Docker de producción** (Chromium+Firefox+WebKit, `workers:1`, `retries:1`, como el paso 020) apuntando al `next start` del contenedor.
- **Lighthouse:** mantiene budgets de Fase 1 (Perf ≥ 90, A11y ≥ 98, CLS 0). La ruta `/admin` se excluye de Lighthouse (es app autenticada, no parte del sitio público).
- **Regresión visual:** comparación de screenshots contra los `shots/` de Fase 1 (mismos viewports) — sin diferencias.

Validadores del orquestador activos en Fase 2: cero `fetch('/api/…')` en RSC, `getPayload` local, Server Actions para mutación, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, tokens/escala 4-8pt intactos.

---

## 9. Riesgos y mitigaciones

1. **Divergencia tipos `src/content` ↔ `payload-types.ts`** (campo renombrado, tipo distinto). → Mitigación: `payload-types` es la fuente única; los seeds importan los fixtures y el compilador (`typecheck`) + `check:content` detectan cualquier drift; los `codigo`/`slug` como claves naturales garantizan el mapeo.
2. **Pérdida de fidelidad en seeds** (un texto se "mejora" o se pierde un carácter). → `check:content` contra el render de Payload como gate bloqueante; seeds leen literalmente los `export const`.
3. **Regresión visual por migración RSC** (props reordenadas, un bloque queda vacío). → Shape de props idéntico + comparación de screenshots + suite E2E completa de Fase 1 verde.
4. **`fetch` accidental al propio API en vez de Local API** (patrón común en migraciones a CMS). → Validador del orquestador bloquea `fetch('/api')`; convención: consulta solo en `page.tsx`/`layout.tsx`/Server Action con `getPayload`.
5. **Arranque en frío de Postgres en dev / OOM en cross-engine** (ya visto en paso 020 con 8 GB). → `docker compose` con healthcheck (`depends_on: healthy`); cross-engine `workers:1`; seed idempotente para reintentos.

---

## 10. Definition of Done de la Fase 2

- [ ] `docker compose up` desde clon limpio deja el producto **migrado, sembrado y sirviendo** (sitio + `/admin`).
- [ ] **TODOS** los textos de Fase 1 renderizan idénticos desde PostgreSQL — `check:content` **verde** contra el render de Payload.
- [ ] Admin operativo en español con roles `admin`/`editor` (matriz §1.12) y **export CSV** de leads.
- [ ] Formularios (`ContactForm`, `TasacionForm`) guardan leads en `payload.create` — honeypot, validación zod, mensajes y redirect **idénticos**; `data/leads.jsonl` retirado.
- [ ] **draft → published** se refleja en el sitio público (solo published visible; revalidación al publicar).
- [ ] Validadores del orquestador **verdes**: `getPayload` local, cero `fetch('/api')` en RSC, Server Actions para mutación, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, tokens/escala intactos.
- [ ] Suites completas **Fase 1 + Fase 2** verdes en **3 motores** (Chromium/Firefox/WebKit) contra el Docker de producción.
- [ ] **Lighthouse** mantiene los budgets de Fase 1 (Perf ≥ 90, A11y ≥ 98, CLS 0).
- [ ] **Cero secretos expuestos** (`.env.example` sin valores reales; nada con `NEXT_PUBLIC_` sensible).
- [ ] **Screenshots** comparados contra `shots/` de Fase 1 — sin regresión visual.
- [ ] **README final** con instalación (`docker compose up`) + personalización del contenido para el comprador (cómo editar, publicar, exportar leads).

---

## 11. Auditoría de consistencia interna (cierre)

1. **Todo módulo del digest tiene ficha y viceversa:** `announcement, errors, faq, features, hero(+quickSearch labels+rangos), leads(copy+tipo Lead), legal, marcas, nav, site(+SEO), stats, steps, testimonials, vehiculos` → todos mapeados. **`stats` fue detectado sin ficha en §1 y subsanado en §4 como Global `trustBar`** (chequeo 1 ✓, con la corrección de conteo a 10 globals).
2. **Todo campo TS existe con tipo Payload compatible y ninguno inventado:** los `*Titulo`/`frm*`/`spec*`/labels sueltos se agruparon en globals de copy (mismos nombres de campo); `estadoLabels`/`transmisionLabels`/`filtroLabels` (Records) → `group`; `galeria`/`redes`/`cuerpo`/`items` (arrays) → `array`; enums (`transmision`,`estado`,`combustible`,`carroceria`) → `select` con las mismas opciones. Añadidos justificados y marcados como **nuevos** (no del digest): `status` (draft/published), `order`, `leads.status`, `users.role/name` — requeridos por la arquitectura CMS, no contenido inventado.
3. **Todo valor de content → seed:** ver `seeds-map.json`; 42 registros + 9(+1 `trustBar`) globals + 1 user.
4. **Toda página/bloque que importa content → plan de migración:** 11 bloques + 9 rutas/archivos en §4.
5. **Toda Server Action → migración:** `submitContacto`, `submitTasacion` (§4.5).
6. **`leads`/`users`/`media` completos con access control:** §1.12–1.14.
7. **Env completas y sin `NEXT_PUBLIC_` en secretos:** §6.
8. **Conteos §0 exactos** (con la corrección de §4: **10 globals**, **≈185 campos**).
9. **Apéndice machine-readable coincide campo a campo** (abajo).

---

## Apéndice machine-readable

### `collections.json`
```json
{
  "collections": [
    {"slug":"users","type":"collection","auth":true,"access":{"read":"authenticated","create":"admin","update":"self-or-admin","delete":"admin"},"fields":[{"name":"email","type":"email","required":true},{"name":"name","type":"text","required":true},{"name":"role","type":"select","required":true,"options":["admin","editor"]}]},
    {"slug":"media","type":"collection","upload":true,"access":{"read":"public","create":"authenticated","update":"authenticated","delete":"admin"},"fields":[{"name":"alt","type":"text","required":true}]},
    {"slug":"leads","type":"collection","timestamps":true,"access":{"read":"authenticated","create":"authenticated(overrideAccess via ServerAction)","update":"authenticated","delete":"admin"},"fields":[{"name":"formType","type":"select","required":true,"options":["contacto","tasacion"]},{"name":"nombre","type":"text","required":true},{"name":"telefono","type":"text","required":true},{"name":"email","type":"text","required":false},{"name":"mensaje","type":"textarea","required":false},{"name":"vehiculoInteres","type":"text","required":false},{"name":"marcaAuto","type":"text","required":false},{"name":"modeloAuto","type":"text","required":false},{"name":"anioAuto","type":"number","required":false},{"name":"kmAuto","type":"number","required":false},{"name":"privacidad","type":"checkbox","required":true},{"name":"userAgent","type":"text","required":false},{"name":"status","type":"select","required":true,"options":["nuevo","contactado","descartado"]}]},
    {"slug":"vehiculos","type":"collection","versions":{"drafts":true},"access":{"read":"public(published)","write":"authenticated"},"fields":[{"name":"codigo","type":"text","required":true,"unique":true},{"name":"slug","type":"text","required":true,"unique":true},{"name":"marca","type":"relationship","relationTo":"marcas","required":true},{"name":"modelo","type":"text","required":true},{"name":"anio","type":"number","required":true},{"name":"precio","type":"number","required":true},{"name":"kilometraje","type":"number","required":true},{"name":"transmision","type":"select","required":true,"options":["manual","automatica"]},{"name":"estado","type":"select","required":true,"options":["disponible","reservado","vendido"]},{"name":"combustible","type":"select","required":true,"options":["nafta","diesel","hibrido","electrico"]},{"name":"descripcion","type":"textarea","required":true},{"name":"galeria","type":"array","required":true,"fields":[{"name":"seed","type":"text","required":true},{"name":"carroceria","type":"select","required":true,"options":["sedan","suv","hatchback","pickup","coupe"]},{"name":"color","type":"text","required":true},{"name":"alt","type":"text","required":true}]},{"name":"destacado","type":"checkbox","required":true},{"name":"fechaPublicado","type":"date","required":true},{"name":"order","type":"number","required":false},{"name":"status","type":"select","options":["draft","published"]}]},
    {"slug":"marcas","type":"collection","access":{"read":"public","write":"authenticated"},"fields":[{"name":"codigo","type":"text","required":true,"unique":true},{"name":"nombre","type":"text","required":true},{"name":"logoSeed","type":"text","required":true},{"name":"order","type":"number","required":false}]},
    {"slug":"features","type":"collection","versions":{"drafts":true},"access":{"read":"public(published)","write":"authenticated"},"fields":[{"name":"codigo","type":"text","required":true},{"name":"icono","type":"text","required":true},{"name":"titulo","type":"text","required":true},{"name":"texto","type":"textarea","required":true},{"name":"order","type":"number","required":false},{"name":"status","type":"select","options":["draft","published"]}]},
    {"slug":"steps","type":"collection","access":{"read":"public","write":"authenticated"},"fields":[{"name":"numero","type":"number","required":true},{"name":"icono","type":"text","required":true},{"name":"titulo","type":"text","required":true},{"name":"texto","type":"textarea","required":true},{"name":"order","type":"number","required":false}]},
    {"slug":"testimonials","type":"collection","versions":{"drafts":true},"access":{"read":"public(published)","write":"authenticated"},"fields":[{"name":"codigo","type":"text","required":true},{"name":"nombre","type":"text","required":true},{"name":"ubicacion","type":"text","required":true},{"name":"texto","type":"textarea","required":true},{"name":"avatarSeed","type":"text","required":true},{"name":"rating","type":"number","required":true},{"name":"order","type":"number","required":false},{"name":"status","type":"select","options":["draft","published"]}]},
    {"slug":"faq","type":"collection","versions":{"drafts":true},"access":{"read":"public(published)","write":"authenticated"},"fields":[{"name":"codigo","type":"text","required":true},{"name":"pregunta","type":"text","required":true},{"name":"respuesta","type":"textarea","required":true},{"name":"order","type":"number","required":false},{"name":"status","type":"select","options":["draft","published"]}]},
    {"slug":"searchRangosAnio","type":"collection","access":{"read":"public","write":"authenticated"},"fields":[{"name":"value","type":"text","required":true,"unique":true},{"name":"label","type":"text","required":true},{"name":"anioMin","type":"number","required":false},{"name":"anioMax","type":"number","required":false},{"name":"order","type":"number","required":false}]},
    {"slug":"searchRangosPrecio","type":"collection","access":{"read":"public","write":"authenticated"},"fields":[{"name":"value","type":"text","required":true,"unique":true},{"name":"label","type":"text","required":true},{"name":"precioMin","type":"number","required":false},{"name":"precioMax","type":"number","required":false},{"name":"order","type":"number","required":false}]}
  ],
  "globals": [
    {"slug":"site","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"nombre","type":"text","required":true},{"name":"claim","type":"text","required":true},{"name":"whatsappNumero","type":"text","required":true},{"name":"whatsappMensajeBase","type":"textarea","required":true},{"name":"email","type":"text","required":true},{"name":"telefono","type":"text","required":true},{"name":"direccion","type":"text","required":true},{"name":"horarios","type":"text","required":true},{"name":"redes","type":"array","required":false,"fields":[{"name":"nombre","type":"text","required":true},{"name":"url","type":"text","required":true}]},{"name":"seo","type":"group","fields":[{"name":"ogClaim","type":"text","required":true},{"name":"metaHomeTitulo","type":"text","required":true},{"name":"metaHomeDescripcion","type":"textarea","required":true},{"name":"metaCatalogoTitulo","type":"text","required":true},{"name":"metaCatalogoDescripcion","type":"textarea","required":true},{"name":"metaDetalleTitulo","type":"text","required":true},{"name":"metaDetalleDescripcion","type":"textarea","required":true},{"name":"metaGraciasTitulo","type":"text","required":true},{"name":"metaGraciasDescripcion","type":"text","required":true},{"name":"metaPrivacidadTitulo","type":"text","required":true},{"name":"metaTerminosTitulo","type":"text","required":true}]}]},
    {"slug":"nav","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"items","type":"array","required":true,"fields":[{"name":"label","type":"text","required":true},{"name":"href","type":"text","required":true}]},{"name":"legales","type":"array","required":true,"fields":[{"name":"label","type":"text","required":true},{"name":"href","type":"text","required":true}]},{"name":"ctaWhatsapp","type":"text","required":true}]},
    {"slug":"announcement","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"activo","type":"checkbox","required":true},{"name":"texto","type":"text","required":true}]},
    {"slug":"hero","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"badge","type":"text","required":true},{"name":"headline","type":"text","required":true},{"name":"subheadline","type":"textarea","required":true},{"name":"ctaPrimario","type":"text","required":true},{"name":"ctaSecundario","type":"text","required":true},{"name":"vehiculoDestacado","type":"relationship","relationTo":"vehiculos","required":true},{"name":"quickSearch","type":"group","fields":[{"name":"marca","type":"text","required":true},{"name":"anio","type":"text","required":true},{"name":"precio","type":"text","required":true},{"name":"boton","type":"text","required":true},{"name":"marcaPlaceholder","type":"text","required":true},{"name":"anioPlaceholder","type":"text","required":true},{"name":"precioPlaceholder","type":"text","required":true}]}]},
    {"slug":"legal","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"actualizadoLabel","type":"text","required":true},{"name":"privacidad","type":"group","fields":[{"name":"titulo","type":"text","required":true},{"name":"actualizado","type":"text","required":true},{"name":"cuerpo","type":"array","required":true,"fields":[{"name":"parrafo","type":"textarea","required":true}]}]},{"name":"terminos","type":"group","fields":[{"name":"titulo","type":"text","required":true},{"name":"actualizado","type":"text","required":true},{"name":"cuerpo","type":"array","required":true,"fields":[{"name":"parrafo","type":"textarea","required":true}]}]}]},
    {"slug":"trustBar","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"items","type":"array","required":true,"fields":[{"name":"valor","type":"number","required":true},{"name":"sufijo","type":"text","required":false},{"name":"etiqueta","type":"text","required":true}]}]},
    {"slug":"sectionHeadings","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"featuresTitulo","type":"text","required":true},{"name":"stepsTitulo","type":"text","required":true},{"name":"testimonialsTitulo","type":"text","required":true},{"name":"faqTitulo","type":"text","required":true},{"name":"catalogoDestacadoTitulo","type":"text","required":true},{"name":"catalogoDestacadoLink","type":"text","required":true},{"name":"catalogoDestacadoVacio","type":"textarea","required":true},{"name":"catalogoTitulo","type":"text","required":true},{"name":"relacionadosTitulo","type":"text","required":true},{"name":"contactoCtaTitulo","type":"text","required":true},{"name":"contactoCtaSubtitulo","type":"textarea","required":true},{"name":"contactoCtaAlternativa","type":"text","required":true},{"name":"tasacionTitulo","type":"text","required":true},{"name":"tasacionSubtitulo","type":"textarea","required":true}]},
    {"slug":"formCopy","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"frmLabelNombre","type":"text","required":true},{"name":"frmLabelTelefono","type":"text","required":true},{"name":"frmLabelEmail","type":"text","required":true},{"name":"frmLabelMensaje","type":"text","required":true},{"name":"frmLabelPrivacidad","type":"text","required":true},{"name":"frmBotonContacto","type":"text","required":true},{"name":"frmPhNombre","type":"text","required":true},{"name":"frmPhTelefono","type":"text","required":true},{"name":"frmPhEmail","type":"text","required":true},{"name":"frmErrNombre","type":"text","required":true},{"name":"frmErrTelefono","type":"text","required":true},{"name":"frmErrEmail","type":"text","required":true},{"name":"frmErrRequerido","type":"text","required":true},{"name":"frmErrPrivacidad","type":"text","required":true},{"name":"frmErrAnio","type":"text","required":true},{"name":"frmErrKm","type":"text","required":true},{"name":"frmErrorBanner","type":"text","required":true},{"name":"frmBotonEnviando","type":"text","required":true},{"name":"frmTriggerTasacion","type":"text","required":true},{"name":"frmLabelMarcaAuto","type":"text","required":true},{"name":"frmPhMarcaAuto","type":"text","required":true},{"name":"frmLabelModeloAuto","type":"text","required":true},{"name":"frmPhModeloAuto","type":"text","required":true},{"name":"frmLabelAnioAuto","type":"text","required":true},{"name":"frmPhAnioAuto","type":"text","required":true},{"name":"frmLabelKmAuto","type":"text","required":true},{"name":"frmPhKmAuto","type":"text","required":true},{"name":"frmBotonTasacion","type":"text","required":true},{"name":"graciasTitulo","type":"text","required":true},{"name":"graciasTexto","type":"textarea","required":true},{"name":"graciasCta","type":"text","required":true}]},
    {"slug":"uiLabels","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"catalogoContador","type":"text","required":true},{"name":"catalogoOrdenLabel","type":"text","required":true},{"name":"catalogoFiltroVacio","type":"textarea","required":true},{"name":"catalogoLimpiarFiltros","type":"text","required":true},{"name":"catalogoChipTodos","type":"text","required":true},{"name":"catalogoChipDisponibles","type":"text","required":true},{"name":"filtroLabels","type":"group","fields":[{"name":"marca","type":"text","required":true},{"name":"estado","type":"text","required":true},{"name":"transmision","type":"text","required":true}]},{"name":"estadoLabels","type":"group","fields":[{"name":"disponible","type":"text","required":true},{"name":"reservado","type":"text","required":true},{"name":"vendido","type":"text","required":true}]},{"name":"transmisionLabels","type":"group","fields":[{"name":"automatica","type":"text","required":true},{"name":"manual","type":"text","required":true}]},{"name":"specLabelMarca","type":"text","required":true},{"name":"specLabelAnio","type":"text","required":true},{"name":"specLabelKilometraje","type":"text","required":true},{"name":"specLabelTransmision","type":"text","required":true},{"name":"detalleCtaWhatsapp","type":"text","required":true},{"name":"detalleCtaVendido","type":"text","required":true},{"name":"ordenOpciones","type":"array","required":true,"fields":[{"name":"value","type":"text","required":true,"admin":{"readOnly":true}},{"name":"label","type":"text","required":true}]}]},
    {"slug":"errorPages","type":"global","access":{"read":"public","write":"authenticated"},"fields":[{"name":"notFoundTitulo","type":"text","required":true},{"name":"notFoundTexto","type":"textarea","required":true},{"name":"errorBoundaryTexto","type":"textarea","required":true},{"name":"volverAlInicio","type":"text","required":true}]}
  ]
}
```

### `seeds-map.json`
```json
{
  "users": {"source":"env","keys":["PAYLOAD_ADMIN_EMAIL","PAYLOAD_ADMIN_PASSWORD"],"data":{"role":"admin","name":"Administrador"}},
  "site": {"source":"src/content/site.ts","keys":["site","ogClaim","metaHomeTitulo","metaHomeDescripcion","metaCatalogoTitulo","metaCatalogoDescripcion","metaDetalleTitulo","metaDetalleDescripcion","metaGraciasTitulo","metaGraciasDescripcion","metaPrivacidadTitulo","metaTerminosTitulo"]},
  "nav": {"source":"src/content/nav.ts","keys":["nav"]},
  "announcement": {"source":"src/content/announcement.ts","keys":["announcement"]},
  "hero": {"source":"src/content/hero.ts","keys":["hero","quickSearchLabels"],"relations":{"vehiculoDestacado":"vehiculos.slug==hero.vehiculoDestacadoSlug"}},
  "legal": {"source":"src/content/legal.ts","keys":["legal","legalActualizadoLabel"]},
  "trustBar": {"source":"src/content/stats.ts","keys":["stats.items"]},
  "sectionHeadings": {"source":["src/content/features.ts","src/content/steps.ts","src/content/testimonials.ts","src/content/faq.ts","src/content/vehiculos.ts","src/content/leads.ts"],"keys":["featuresTitulo","steps.titulo","testimonialsTitulo","faqTitulo","catalogoDestacadoTitulo","catalogoDestacadoLink","catalogoDestacadoVacio","catalogoTitulo","relacionadosTitulo","contactoCtaTitulo","contactoCtaSubtitulo","contactoCtaAlternativa","tasacionTitulo","tasacionSubtitulo"]},
  "formCopy": {"source":"src/content/leads.ts","keys":["frmLabel*","frmPh*","frmErr*","frmBoton*","frmTriggerTasacion","gracias*"]},
  "uiLabels": {"source":"src/content/vehiculos.ts","keys":["catalogoContador","catalogoOrdenLabel","catalogoFiltroVacio","catalogoLimpiarFiltros","catalogoChipTodos","catalogoChipDisponibles","catalogoFiltroLabels","estadoLabels","transmisionLabels","specLabel*","detalleCtaWhatsapp","detalleCtaVendido","catalogoOrdenOpciones"]},
  "errorPages": {"source":"src/content/errors.ts","keys":["notFoundTitulo","notFoundTexto","errorBoundaryTexto","volverAlInicio"]},
  "vehiculos": {"source":"src/content/vehiculos.ts","keys":["vehiculos"],"naturalKey":"slug","count":12,"relations":{"marca":"marcas.codigo==vehiculo.marca"}},
  "marcas": {"source":"src/content/marcas.ts","keys":["marcas"],"naturalKey":"codigo","count":8},
  "features": {"source":"src/content/features.ts","keys":["features"],"naturalKey":"codigo","count":4},
  "steps": {"source":"src/content/steps.ts","keys":["steps.items"],"naturalKey":"numero","count":3},
  "testimonials": {"source":"src/content/testimonials.ts","keys":["testimonials"],"naturalKey":"codigo","count":3},
  "faq": {"source":"src/content/faq.ts","keys":["faq"],"naturalKey":"codigo","count":5},
  "searchRangosAnio": {"source":"src/content/hero.ts","keys":["quickSearchAnioRangos"],"naturalKey":"value","count":4},
  "searchRangosPrecio": {"source":"src/content/hero.ts","keys":["quickSearchPrecioRangos"],"naturalKey":"value","count":3},
  "leads": {"source":"none","note":"jamás se siembra"}
}
```

### `migration-map.json`
```json
{
  "src/app/(frontend)/layout.tsx": "findGlobal('nav') + findGlobal('announcement') + findGlobal('site')",
  "src/components/blocks/Hero.tsx": "home page.tsx: findGlobal('hero') + find('vehiculos',{where:{slug:heroDestacado}})",
  "src/components/ui/QuickSearch.tsx": "home page.tsx props: find('searchRangosAnio'), find('searchRangosPrecio'), find('marcas')",
  "src/components/blocks/TrustBar.tsx": "home page.tsx: findGlobal('trustBar')",
  "src/components/blocks/FeaturedCatalog.tsx": "home page.tsx: find('vehiculos',{where:{destacado:true,status:'published'},sort:'order'}) + find('marcas')",
  "src/components/blocks/HowItWorks.tsx": "home page.tsx: find('steps',{sort:'order'}) + findGlobal('sectionHeadings')",
  "src/components/blocks/Differentiators.tsx": "home page.tsx: find('features',{sort:'order'}) + findGlobal('sectionHeadings')",
  "src/components/blocks/Testimonials.tsx": "home page.tsx: find('testimonials',{sort:'order'}) + findGlobal('sectionHeadings')",
  "src/components/blocks/Faq.tsx": "home page.tsx: find('faq',{sort:'order'}) + findGlobal('sectionHeadings')",
  "src/components/blocks/ContactCta.tsx": "home page.tsx: findGlobal('sectionHeadings') + findGlobal('formCopy') + findGlobal('site')",
  "src/components/blocks/ContactForm.tsx": "props desde home page.tsx: findGlobal('formCopy')",
  "src/components/blocks/TasacionForm.tsx": "props desde home page.tsx: findGlobal('formCopy')",
  "src/app/(frontend)/vehiculos/page.tsx": "find('vehiculos',{where:{status:'published'},sort}) + findGlobal('uiLabels') + find('marcas')",
  "src/app/(frontend)/vehiculos/[slug]/page.tsx": "find('vehiculos',{where:{slug}}) + findGlobal('uiLabels') + findGlobal('site')",
  "src/components/blocks/Related.tsx": "[slug]/page.tsx: find('vehiculos',{where:mismaMarca,limit}) + findGlobal('sectionHeadings')",
  "src/app/(frontend)/gracias/page.tsx": "findGlobal('formCopy')",
  "src/app/(frontend)/privacidad/page.tsx": "findGlobal('legal')",
  "src/app/(frontend)/terminos/page.tsx": "findGlobal('legal')",
  "src/app/(frontend)/not-found.tsx": "findGlobal('errorPages')",
  "src/app/(frontend)/error.tsx": "fixture src/content/errors.ts (client boundary — sin getPayload)",
  "src/app/(frontend)/sitemap.ts": "find('vehiculos',{where:{status:'published'}})",
  "src/app/(frontend)/opengraph-image.tsx": "findGlobal('site').seo",
  "src/lib/actions/leads.ts": "payload.create({collection:'leads',...,overrideAccess:true}) reemplaza appendFile(data/leads.jsonl)"
}
```

### `env.json`
```json
{
  "env": [
    {"name":"DATABASE_URI","secret":true,"public":false,"example":"postgres://vertice:vertice@localhost:5432/vertice","usedBy":"payload.config"},
    {"name":"PAYLOAD_SECRET","secret":true,"public":false,"example":"change-me-32-chars-min-secret","usedBy":"payload.config"},
    {"name":"PAYLOAD_ADMIN_EMAIL","secret":true,"public":false,"example":"admin@verticeautomotores.com","usedBy":"src/seed"},
    {"name":"PAYLOAD_ADMIN_PASSWORD","secret":true,"public":false,"example":"ChangeMe123!","usedBy":"src/seed"},
    {"name":"NEXT_PUBLIC_SERVER_URL","secret":false,"public":true,"example":"http://localhost:3000","usedBy":"sitemap, metadata, OG"},
    {"name":"NEXT_PUBLIC_SITE_URL","secret":false,"public":true,"example":"http://localhost:3000","usedBy":"metadata Fase 1 (si existe)"},
    {"name":"ANALYTICS_ID","secret":false,"public":false,"example":"","usedBy":"lib/analytics (si el producto lo usa)"}
  ]
}
```

---

**Apéndice de sugerencias de UI (NO se ejecutan en Fase 2 — solo registro):**
1. `LazyMotion`/feature-split de Framer Motion para bajar el JS first-load (P2 de REVISION.md) — pendiente de Fase 1, no lo introduce el CMS.
2. Conectar `media` a las galerías de vehículos (fotos reales) — mejora futura; hoy el render por `seed`/color se mantiene idéntico.
3. Campo `precioNegociable`/`etiquetaOferta` en `vehiculos` — no existe en el digest; no se agrega.

*Estas sugerencias quedan documentadas y explícitamente fuera del alcance de la migración (regla de no-regresión de UI).*
