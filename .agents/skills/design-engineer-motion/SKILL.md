---
name: design-engineer-motion
description: Reglas obligatorias de micro-interacciones y movimiento para componentes interactivos. Usar SIEMPRE al crear o tocar botones, links, cards clicables, modales, menús, formularios o cualquier carga asíncrona - elimina estados muertos (hover, focus-visible, active, disabled), exige spring physics de Framer Motion y skeletons/spinners en toda carga.
---

# Design Engineer — Micro-interacciones y Movimiento

Un elemento interactivo sin estados definidos es un bug de UX. Estas reglas aplican
a TODO elemento clicable y a TODA carga asíncrona del proyecto.

## 1. Cero estados muertos

Cada elemento clicable (botón, link, card interactiva, tab, toggle) define
explícitamente sus CUATRO estados:

| Estado | Qué debe cambiar (mínimo) |
|---|---|
| `hover:` | feedback visible (fondo/borde/elevación/escala sutil) |
| `focus-visible:` | anillo de foco del sistema (`ring-2 ring-ring ring-offset-2`) |
| `active:` | respuesta táctil (p. ej. `active:scale-[0.98]` o cambio de tono) |
| `disabled:` | `disabled:opacity-50 disabled:pointer-events-none` + `aria-disabled` |

Un `<button>` con solo `hover:` está incompleto. Verificalo con teclado (Tab) además
del mouse.

## 2. Movimiento con física (Framer Motion)

- Componentes complejos (modales, menús móviles, popovers, drawers, acordeones)
  entran y salen con **spring physics**: `transition={{ type: "spring", stiffness: 300, damping: 30 }}`
  (ajustá stiffness/damping al carácter del sistema, no uses duraciones lineales secas).
- Animá SOLO `transform` y `opacity` (nada de animar width/height/top salvo layout
  animations de Framer que lo resuelven por transform).
- `AnimatePresence` para desmontajes; nada "desaparece de golpe".
- **`prefers-reduced-motion` obligatorio:** toda animación tiene su versión reducida
  (usar `useReducedMotion()` o media query) — el contenido nunca depende del motion.

## 3. Cargas asíncronas visibles

- Toda operación asíncrona (submit de form, fetch, cambio de ruta con datos) muestra
  **skeleton** (contenido con forma) o **spinner** (acciones puntuales) desde el
  primer frame. Prohibido el "click y no pasa nada".
- Botones de submit: estado `loading` con spinner + `disabled` + texto de estado
  (`aria-busy="true"`).
- Los skeletons replican el layout final (evitan CLS) y usan el token de superficie
  (`bg-muted animate-pulse`), no grises inventados.

## Checklist antes de cerrar el paso

1. Tab por todos los elementos nuevos: ¿todos muestran focus-visible?
2. ¿Todos los clicables tienen los 4 estados? ¿Los disabled se ven y se anuncian?
3. ¿Modales/menús usan spring + AnimatePresence + reduced-motion?
4. Simulá red lenta: ¿toda carga muestra skeleton/spinner sin saltos de layout?
