Prompt 08/21 — Shell: NavShell, MobileMenu, FooterShell, ThemeToggle, layout  [CAPACIDAD: ALTO]

CONTEXTO
- Existe arnés smoke (07). Falta el chrome del sitio. Cubre CMP-07 NavShell, CMP-08 MobileMenu, CMP-09 FooterShell, CMP-11 ThemeToggle, SEC-13 Footer, TXT-007/130-140/101-104.
- Leé CLAUDE.md + ARQUITECTURA.md. graphify para ver content/nav, content/site. Skills:
  * arquitectura-headless (sticky+blur, landmarks, skip-link, a11y).
  * design-engineer-motion (MobileMenu spring ANM-04, focus trap; toggle con 4 estados).
  * guardian-espacial-tipografico (jerarquía footer, dual-theme).
  * ui-ux-pro-max: `... search.py "navbar sticky footer menú mobile drawer" --domain ux --stack react`.

PRECONDICIÓN
- `npm run test:e2e:smoke` + lint + typecheck verdes. Corregí regresiones primero.

OBJETIVO
- Navbar sticky con blur al scroll, menú mobile drawer accesible, footer completo, toggle de tema persistente, montados en layout raíz con skip-link y landmarks. Sin FOUC (script del prompt 02).

PAYLOAD
- Nav items (CNT-02): Inicio /, Catálogo /vehiculos, Cómo funciona /#como-funciona, Vende tu auto /#tasacion, Contacto /#contacto. Legales: Privacidad /privacidad, Términos /terminos. CTA WhatsApp "Consultar" (TXT-007) → wa.me con site.whatsappNumero + mensaje genérico.
- Footer (SEC-13): 4 columnas desktop / apiladas mobile:
    col1: Logo (AST-01) + claim TXT-101 "La agencia de autos usados en la que puedes confiar."
    col2: Navegación (items de nav)
    col3: Legal (legales)
    col4: Contacto: direccion TXT-102, horarios TXT-103, email, telefono, botón WhatsApp.
  Barra inferior: copyright TXT-104 "© {año} Vértice Automotores. Todos los derechos reservados." (año dinámico server-render, sin mismatch) + links legales.
- aria-labels: nav "Navegación" (TXT-140), toggle "Cambiar tema" (TXT-137), abrir menú "Abrir menú" (TXT-138), cerrar "Cerrar menú" (TXT-139).

PLAN DE ARCHIVOS
- src/components/ui/ThemeToggle.tsx (CMP-11, 'use client') — botón icono sol/luna (lucide Sun/Moon). Lee data-theme actual, togglea, persiste localStorage('theme'), aplica setAttribute en <html>. aria-pressed/aria-label TXT-137, target ≥44px. Dispara trackEvent('theme_toggle',{tema}).
- src/components/ui/NavShell.tsx (CMP-07) — RSC contenedor + hoja client para el listener de scroll (NavScroll.tsx client que aplica bg-background/80 backdrop-blur border-b border-border al hacer scroll >8px). sticky top-0 z-sticky. Logo, links (aria-current en activo vía usePathname en un client wrapper o Link con comparación), ThemeToggle, WhatsApp Button, hamburguesa <md. <nav aria-label="Navegación">.
- src/components/ui/MobileMenu.tsx (CMP-08, 'use client') — Radix Dialog como drawer desde la derecha, overlay bg-background/70 backdrop-blur, panel con links en columna, WhatsApp + ThemeToggle al pie. Entrada spring ANM-04 (Framer: translateX 100%→0). focus trap (Radix lo da), Esc cierra, aria-expanded en trigger. Cierre por botón/overlay/Esc.
- src/components/ui/FooterShell.tsx (CMP-09) — <footer> RSC, 4 columnas responsivas, año con new Date().getFullYear() en server.
- src/lib/analytics.ts — trackEvent(name,payload): si !process.env.ANALYTICS_ID → no-op; si hay ID, push a dataLayer/console. (Wrapper, sin script externo si vacío.)
- src/lib/whatsapp.ts — buildWhatsappUrl({numero, modelo?, id?, mensajeBase}): reemplaza {modelo}/{id}; encodeURIComponent; retorna https://wa.me/{numero}?text=...
- src/app/(frontend)/layout.tsx (actualizar) — <html suppressHydrationWarning> con themeScript en <head>, fuente, skip-link "Saltar al contenido" → #main, <NavShell/>, <main id="main">{children}</main>, <FooterShell/>.

CÓDIGO DE REFERENCIA — NavScroll (client leaf):
  'use client';
  export function useScrolled(threshold=8){const [s,setS]=useState(false);useEffect(()=>{const on=()=>setS(window.scrollY>threshold);on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on);},[threshold]);return s;}

INSTRUCCIONES
1. ThemeToggle primero; verificá persistencia (recargar mantiene tema) y sin FOUC.
2. NavShell + NavScroll: sticky, transparente arriba, blur+borde al scrollear. aria-current en link activo.
3. MobileMenu con Radix Dialog + Framer spring; focus trap y Esc.
4. FooterShell con año dinámico server.
5. analytics.ts + whatsapp.ts.
6. Montá todo en layout con skip-link y landmarks (header/nav/main/footer).
7. Ampliá e2e: smoke assert navbar visible, footer con copyright del año, toggle cambia data-theme y persiste tras reload, menú mobile abre/cierra por Esc y overlay, screenshots navbar/footer en 3 bp × 2 temas.
8. test:e2e:smoke + test:a11y + check:tokens + lint + typecheck verdes.

QUÉ NO HACER
- Lista blanca: ThemeToggle, NavShell, NavScroll, MobileMenu, FooterShell, layout.tsx, lib/analytics.ts, lib/whatsapp.ts, e2e updates.
- PROHIBIDO: 'use client' en NavShell/FooterShell salvo el leaf de scroll y el menú; hex en className; script externo de analítica si ANALYTICS_ID vacío; fetch interno; tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Navbar sticky con blur al scroll; menú mobile accesible (Esc/overlay/focus trap); footer con 4 columnas y copyright del año; toggle persistente sin FOUC.
- test:e2e:smoke + test:a11y (0 serias) + check:tokens + lint + typecheck verdes. Screenshots en shots/.
- CLAUDE.md §3 (shell), §8. Commit: `git commit -m "Step 008: shell-nav-footer-toggle"`.

RUNBOOK
- FOUC al recargar → script del prompt 02 debe estar; ThemeToggle no debe re-aplicar en un useEffect tardío que pise el valor.
- Hydration mismatch en copyright año → renderizá el año en server (Footer es RSC); no uses Date en client.
- Focus trap no funciona → usá Radix Dialog (lo provee); no reinventes.
- aria-current no marca → compará pathname normalizado.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual 3 bp × 2 temas: navbar (transparente→blur), menú mobile abre/cierra, footer completo, toggle. Forms N/A aquí. test:e2e:smoke/a11y/tokens/content verdes. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
