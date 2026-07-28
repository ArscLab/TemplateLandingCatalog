Prompt 04/18 — Globals de contenido (grupo 1): site, nav, announcement, hero, legal, trustBar  [CAPACIDAD: BÁSICO]

CONTEXTO
Colecciones listas. Ahora los 6 primeros globals (incluye `trustBar` ← `src/content/stats.ts`). Sin migrar frontend, sin seeds.
Leé `CLAUDE.md` + `ARQUITECTURA.md`; `CDD.md` referencia. Skill: `arquitectura-headless`.

MANDATO DE ARQUITECTURA (verificado): getPayload local, cero `fetch('/api')`, mutación solo Server Actions, secretos sin `NEXT_PUBLIC_`, `'use client'` solo en hojas, Tailwind sin arbitrarios/hex, sin CSS custom, aislamiento. Una violación invalida el paso.
NO-REGRESIÓN: no tocar UI/textos/estilos/props.

PRECONDICIÓN: lint 0 · typecheck 0 · smoke verde · postgres healthy.

OBJETIVO
Crear globals `Site`, `Nav`, `Announcement`, `Hero`, `Legal`, `TrustBar` en `src/collections/globals/`. Access read=public, write=authenticated. admin.group 'Textos del sitio'. Labels/descripciones en español.

DEFINICIONES INLINE (campos con tipo Payload exacto; todos required salvo indicación):
Site (`globals/Site.ts`): nombre(text), claim(text), whatsappNumero(text, validate /^\d{8,15}$/, desc "Solo dígitos con código país"), whatsappMensajeBase(textarea, desc "Usa {modelo} y {id}"), email(text, validate email), telefono(text), direccion(text), horarios(text), redes(array NO required, fields nombre(text)/url(text)), seo(group, required, fields: ogClaim, metaHomeTitulo, metaHomeDescripcion(textarea), metaCatalogoTitulo, metaCatalogoDescripcion(textarea), metaDetalleTitulo(text, desc "Patrón con {modelo} {anio}"), metaDetalleDescripcion(textarea, desc "Patrón con {modelo} {anio} {km} {transmision}"), metaGraciasTitulo, metaGraciasDescripcion, metaPrivacidadTitulo, metaTerminosTitulo — todos text salvo los marcados textarea).
Nav (`globals/Nav.ts`): items(array required, fields label(text)/href(text)), legales(array required, fields label/href), ctaWhatsapp(text).
Announcement (`globals/Announcement.ts`): activo(checkbox,required,defaultValue:true,desc "Mostrar la barra de anuncio"), texto(text,required).
Hero (`globals/Hero.ts`): badge(text), headline(text), subheadline(textarea), ctaPrimario(text), ctaSecundario(text), vehiculoDestacado(relationship,relationTo:'vehiculos',required), quickSearch(group,required, fields: marca(text), anio(text), precio(text), boton(text), marcaPlaceholder(text), anioPlaceholder(text), precioPlaceholder(text)).
Legal (`globals/Legal.ts`): actualizadoLabel(text), privacidad(group,required, fields: titulo(text), actualizado(text, desc "Fecha ISO renderizada literal, p.ej. 2026-06-01"), cuerpo(array required, fields parrafo(textarea))), terminos(group,required, misma estructura).
TrustBar (`globals/TrustBar.ts`): items(array,required, fields: valor(number,required), sufijo(text, NO required), etiqueta(text,required)).

Registrá en `payload.config.ts` `globals: [Site, Nav, Announcement, Hero, Legal, TrustBar]` (los otros 4 entran en 05).

INSTRUCCIONES
1. Creá los 6 archivos en `src/collections/globals/`. 2. Registralos en config. 3. `npx payload generate:types`. 4. `npm run dev`: verificá los 6 globals en el grupo "Textos del sitio", con sus grupos/arrays. 5. `CLAUDE.md`. 6. Commit.

QUÉ NO HACER
- No migres frontend ni toques `src/content`/UI. No siembres.
- `metaDetalleTitulo`/`metaDetalleDescripcion` son STRING con tokens ({modelo},{anio},{km},{transmision}) — NO funciones; la interpolación queda para el RSC (Prompt 11).
- Nada de `fetch('/api')`, `NEXT_PUBLIC_` en secretos, Tailwind arbitrario/hex, CSS custom.

CRITERIO DE ACEPTACIÓN
- generate:types OK; typecheck 0; lint 0.
- Los 6 globals en admin con estructura exacta (group seo, arrays redes/items/cuerpo, relación vehiculoDestacado). smoke verde. `CLAUDE.md`; commit.

RUNBOOK
- validate email/regex rompe build → firma incorrecta → `(val)=>/regex/.test(val)||'msg'`.
- group seo no requerido correctamente → poné `required:true` en el group.
- relación vehiculoDestacado vacía impide guardar → esperado (required); se completará al sembrar (06).
Anti-thrashing: 3 intentos → `PENDIENTE CRÍTICO`.

AUTOVALIDACIÓN Y CIERRE
typecheck+lint+smoke; `graphify . --update --code-only`; `CLAUDE.md`; commit: `Step 025: 025-globals-contenido-site-nav-hero-legal-trustbar`. Reporte honesto.
