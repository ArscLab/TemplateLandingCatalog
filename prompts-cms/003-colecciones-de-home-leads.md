Prompt 03/18 — Colecciones de home + `leads`  [CAPACIDAD: BÁSICO]

CONTEXTO
Faltan las colecciones repetibles de home y la de `leads`. Las creás mecánicamente desde la spec inline. Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado por el orquestador): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento de grupos. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props del frontend.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear `Features`, `Steps`, `Testimonials`, `Faq` (repetibles con `order`; drafts donde el CDD lo marca) y `Leads` (persistencia de formularios, campos condicionales, access restringido). Registrar en config. Labels/admin en español.

DEFINICIONES INLINE
Features (versions.drafts): slug 'features', admin.group 'Home', useAsTitle 'titulo', access read=published/write=auth/delete=admin. fields: codigo(text,required), icono(text,required,desc "Nombre exacto del icono de lucide-react, p.ej. RefreshCw"), titulo(text,required), texto(textarea,required), order(number,step1).
Steps (sin drafts): slug 'steps', admin.group 'Home', useAsTitle 'titulo', access read=public/write=auth/delete=admin. fields: numero(number,required), icono(text,required,desc lucide), titulo(text,required), texto(textarea,required), order(number,step1).
Testimonials (versions.drafts): slug 'testimonials', admin.group 'Home', useAsTitle 'nombre', admin.defaultColumns ['nombre','ubicacion','rating'], access read=published/write=auth/delete=admin. fields: codigo(text,required), nombre(text,required), ubicacion(text,required), texto(textarea,required), avatarSeed(text,required), rating(number,required,min:1,max:5), order(number,step1).
Faq (versions.drafts): slug 'faq', admin.group 'Home', useAsTitle 'pregunta', access read=published/write=auth/delete=admin. fields: codigo(text,required), pregunta(text,required), respuesta(textarea,required), order(number,step1).

Leads (timestamps:true, NUNCA público):
  slug 'leads', admin.group 'Contactos', useAsTitle 'nombre',
  admin.defaultColumns ['formType','nombre','telefono','status','createdAt'],
  timestamps: true,
  access: { read: authenticated, create: authenticated, update: authenticated, delete: admin },
    // create público NO se expone en REST; la Server Action usará overrideAccess:true (Prompt 12).
  fields:
    formType(select,required,options:['contacto','tasacion']),
    nombre(text,required), telefono(text,required),
    email(text), mensaje(textarea, admin.condition (data)=>data.formType==='contacto'),
    vehiculoInteres(text, admin.condition contacto),
    marcaAuto(text, admin.condition (data)=>data.formType==='tasacion'),
    modeloAuto(text, admin.condition tasacion),
    anioAuto(number, admin.condition tasacion),
    kmAuto(number, admin.condition tasacion),
    privacidad(checkbox,required),
    userAgent(text, admin.readOnly),
    status(select,required,defaultValue:'nuevo',options:['nuevo','contactado','descartado'])
  createdAt lo provee timestamps:true (no declares campo manual).

Registrá en config el orden final del CDD:
collections: [Users, Media, Leads, Vehiculos, Marcas, Features, Steps, Testimonials, Faq, SearchRangosAnio, SearchRangosPrecio].

INSTRUCCIONES
1. Creá los 5 archivos. 2. Registrá en config con el orden exacto. 3. `npx payload generate:types`. 4. `npm run dev`: verificá campos condicionales de `leads` (los de tasación solo aparecen con formType=tasacion) y que `leads` NO tiene read público. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres. No expongas `leads` en read público.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; typecheck 0; lint 0.
- Las 5 colecciones en admin; condicionales de `leads` funcionan; `leads` inaccesible sin auth (probá GET a su REST sin sesión → 403/forbidden).
- smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- condition no oculta campos → firma `admin.condition` distinta → usá `(data, siblingData) => ...`.
- `leads` visible sin login → access read mal → `read: ({req}) => Boolean(req.user)`.
- rating acepta 0/6 → falta min/max → agregalos.
Anti-thrashing: máx 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 024: 024-colecciones-home-y-leads`. Reporte honesto.
