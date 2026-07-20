# ARQUITECTURA.md — Reglas duras del proyecto (fuente de verdad, NO editar sin razón)

Este documento lo genera y mantiene el orquestador. Todos los prompts asumen que
lo leíste. El orquestador **verifica mecánicamente** varias de estas reglas después
de cada paso (validadores locales): violarlas hace fallar el paso y fuerza reintento.

## Stack obligatorio

- **Framework:** Next.js — estrictamente **App Router** — con TypeScript `strict`.
- **Estilos:** Tailwind CSS como único sistema de estilos. Componentes base sobre
  primitivas accesibles (shadcn/ui + Radix). Iconografía: **lucide-react** (única familia).
- **Motion:** Framer Motion para micro-interacciones y componentes complejos
  (modales, menús) con físicas de resorte (spring).
- **Fase 2 (cuando exista):** Payload CMS integrado nativamente como ruta de Next.js
  (`src/app/(payload)`), base de datos **PostgreSQL**.

## Estructura de directorios (exacta)

- `src/app/(frontend)/` → rutas, layouts y páginas públicas (landing, legales, gracias, 404).
- `src/app/(payload)/`  → panel de administración de Payload (SOLO Fase 2 — no tocar en Fase 1).
- `src/collections/`    → esquemas de colecciones Payload/PostgreSQL (SOLO Fase 2).
- `src/components/ui/`  → componentes visuales base reutilizables (Button, Field, Modal…).
- `src/components/blocks/` → secciones completas de página (Hero, FeaturesGrid, Pricing…).
- `src/lib/`            → Server Actions, utilidades, tipos compartidos, llamadas internas al CMS.
- `src/content/`        → **contenido tipado de la Fase 1** (ver contrato CMS-Ready abajo).

## Reglas arquitectónicas y de seguridad (verificadas por el orquestador)

1. **Aislamiento frontend/CMS:** los layouts de `(frontend)` jamás interfieren con el
   panel autogenerado de Payload.
2. **Server-First:** React Server Components por defecto. En Fase 2, los componentes
   de `(frontend)` consultan Payload con la **API local** (`getPayload`) — NUNCA con
   `fetch()` HTTP al propio servidor. `fetch("/api/…")` en un Server Component es violación.
3. **Frontera del cliente:** `'use client'` SOLO en componentes hoja que necesiten
   hooks/eventos del DOM. **Prohibido** en `page.tsx`, `layout.tsx` o `template.tsx`.
4. **Secretos:** `DATABASE_URI`, `PAYLOAD_SECRET` y similares **nunca** llevan prefijo
   `NEXT_PUBLIC_`. La conexión a datos es estrictamente del lado del servidor.
5. **Mutaciones seguras:** todo envío de datos del cliente se hace **exclusivamente**
   mediante Server Actions (`'use server'`). Prohibido POST manual a rutas `/api` propias.
6. **HTML dinámico sanitizado:** `dangerouslySetInnerHTML` solo con contenido pasado
   por DOMPurify (o equivalente) en el mismo módulo.

## Reglas de diseño (skills obligatorias — verificadas por el orquestador)

- **Tailwind-only, mobile-first, a11y** (skill `arquitectura-headless`): prohibido CSS
  personalizado fuera de `globals.css`/`tokens.css`/`fonts.css`; prohibidos estilos en
  línea con literales (`style={{ color: '#…' }}`, `style={{ padding: '13px' }}`); todo
  diseño se plantea primero a 390px y escala hacia arriba; HTML semántico y ARIA nativos.
- **Cero estados muertos + motion con física** (skill `design-engineer-motion`): todo
  elemento clicable define `hover`, `focus-visible`, `active` y `disabled`; modales y
  menús usan spring physics de Framer Motion; toda carga asíncrona muestra skeleton o spinner.
- **Escala 4/8pt + variables semánticas** (skill `guardian-espacial-tipografico`):
  espaciado SOLO en la escala de Tailwind (prohibidos valores arbitrarios `w-[13px]`,
  `mt-[7px]`…); colores SOLO vía variables semánticas (`bg-background`, `text-foreground`,
  `border-border`, `bg-primary`…) — **prohibido hex en className**; los hex viven
  únicamente en `globals.css`/`tokens.css` bajo `[data-theme]`; jerarquía tipográfica
  estricta y contraste AA; `font-family` solo existe en tokens/fonts (fuente única).
- **Acabado premium** (skill `ui-ux-pro-max`): bordes sutiles, sombras difuminadas,
  contrastes semánticos, nada de aspecto genérico por defecto.

## Contrato CMS-Ready de `src/content/` (crítico para la Fase 2)

La Fase 1 **no tiene base de datos**: todo el contenido editable vive en `src/content/`
como módulos TypeScript **tipados**, un archivo por dominio (`site.ts`, `sections.ts`,
`features.ts`, `pricing.ts`, `testimonials.ts`, `faq.ts`, …) que exportan datos + sus
tipos. Reglas:

- Cada tipo exportado modela **la futura colección de Payload 1:1** (nombres de campos
  en camelCase estables, sin abreviaturas crípticas).
- Los componentes/bloques importan de `src/content` — **nunca** definen textos inline:
  si un string es visible para el usuario, vive en `src/content` con su ID `TXT-xx`
  como comentario.
- En la Fase 2, estos módulos se convierten en colecciones de Payload y sus valores en
  **seeds**; el frontend migra los imports a `getPayload` sin cambiar el shape de datos.

## Comandos del proyecto

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` · `npm run typecheck` — cero errores es gate de cada paso.
- `npm run test:e2e` · `npm run test:e2e:smoke` · `npm run test:a11y` · `npm run test:lh`
- `npm run check:content` · `npm run check:tokens` — espejo local de los validadores
  del orquestador: corrélos ANTES de reportar un paso como terminado.
