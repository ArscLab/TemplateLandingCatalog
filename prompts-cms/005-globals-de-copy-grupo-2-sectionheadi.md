Prompt 05/18 — Globals de copy (grupo 2): sectionHeadings, formCopy, uiLabels, errorPages + payload-types  [CAPACIDAD: BÁSICO]

CONTEXTO
Cierre de definiciones: los 4 globals de copy suelto. Con esto el panel queda con 11 colecciones + 10 globals. Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear globals `SectionHeadings`, `FormCopy`, `UiLabels`, `ErrorPages`. Access read=public, write=authenticated. admin.group 'Textos del sitio'. Todos los campos required salvo indicación.

DEFINICIONES INLINE
SectionHeadings (`globals/SectionHeadings.ts`) — todos text salvo marcados: featuresTitulo, stepsTitulo, testimonialsTitulo, faqTitulo, catalogoDestacadoTitulo, catalogoDestacadoLink, catalogoDestacadoVacio(textarea), catalogoTitulo, relacionadosTitulo, contactoCtaTitulo, contactoCtaSubtitulo(textarea), contactoCtaAlternativa, tasacionTitulo, tasacionSubtitulo(textarea).
FormCopy (`globals/FormCopy.ts`) — todos text salvo graciasTexto(textarea): frmLabelNombre, frmLabelTelefono, frmLabelEmail, frmLabelMensaje, frmLabelPrivacidad, frmBotonContacto, frmPhNombre, frmPhTelefono, frmPhEmail, frmErrNombre, frmErrTelefono, frmErrEmail, frmErrRequerido, frmErrPrivacidad, frmErrAnio, frmErrKm, frmErrorBanner, frmBotonEnviando, frmTriggerTasacion, frmLabelMarcaAuto, frmPhMarcaAuto, frmLabelModeloAuto, frmPhModeloAuto, frmLabelAnioAuto, frmPhAnioAuto, frmLabelKmAuto, frmPhKmAuto, frmBotonTasacion, graciasTitulo, graciasTexto(textarea), graciasCta.
UiLabels (`globals/UiLabels.ts`): catalogoContador(text, desc "Token {n}"), catalogoOrdenLabel(text), catalogoFiltroVacio(textarea), catalogoLimpiarFiltros(text), catalogoChipTodos(text), catalogoChipDisponibles(text), filtroLabels(group: marca/estado/transmision text), estadoLabels(group: disponible/reservado/vendido text), transmisionLabels(group: automatica/manual text), specLabelMarca(text), specLabelAnio(text), specLabelKilometraje(text), specLabelTransmision(text), detalleCtaWhatsapp(text), detalleCtaVendido(text), ordenOpciones(array required, fields: value(text,required,admin.readOnly, desc "Mapea a filterVehiculos — no editar"), label(text,required)).
ErrorPages (`globals/ErrorPages.ts`): notFoundTitulo(text), notFoundTexto(textarea), errorBoundaryTexto(textarea, desc "Editable solo por despliegue — pantalla de error del cliente"), volverAlInicio(text).

Registrá en config el orden final:
globals: [Site, Nav, Announcement, Hero, Legal, TrustBar, SectionHeadings, FormCopy, UiLabels, ErrorPages].

INSTRUCCIONES
1. Creá los 4 archivos. 2. Registrá los 10 globals en config con ese orden. 3. `npx payload generate:types` → confirmá que `src/payload-types.ts` incluye todas las colecciones y globals. 4. `npm run dev`: los 10 globals visibles. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres.
- `catalogoContador` y metas mantienen tokens ({n},{modelo}…): NO resolver acá.
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; `src/payload-types.ts` con 11 colecciones + 10 globals; typecheck 0; lint 0.
- Panel completo en `/admin` (grupos Catálogo/Home/Textos del sitio/Contactos/Sistema). smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- ordenOpciones.value editable → falta admin.readOnly → agregalo.
- payload-types desactualizado → re-corré generate:types tras registrar.
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 026: 026-globals-copy-y-payload-types`. Reporte honesto.
