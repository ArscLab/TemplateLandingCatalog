Prompt 06/21 — Librería UI base (canónicos + PriceTag)  [CAPACIDAD: ESTÁNDAR]

CONTEXTO
- Existen tokens, content, assets (02-05). Ahora la librería UI canónica sobre shadcn/Radix. Cubre CMP-01 Button, CMP-02 Badge, CMP-03 Field, CMP-06 Skeleton, CMP-10 Avatar (envuelve AST-08), CMP-12 Card, CMP-19 PriceTag. (Modal/Accordion/Nav/Menu/Toggle en prompts posteriores.)
- Leé CLAUDE.md + ARQUITECTURA.md. Consultá graphify por dependencias existentes. Skills:
  * arquitectura-headless (shadcn/Radix, Tailwind, a11y nativa, target ≥44px).
  * design-engineer-motion (4 estados en todo clicable: default/hover/focus-visible/active + disabled/loading donde aplique).
  * guardian-espacial-tipografico (escala 4/8, variables semánticas, jerarquía).
  * ui-ux-pro-max: `... search.py "botones badges cards inputs design system oscuro" --domain style --stack react`; validación UX antes de cerrar: `... search.py "componentes accesibles estados foco" --domain ux --stack react`.

PRECONDICIÓN
- `npm run test:e2e:smoke` (si el arnés existe) + lint + typecheck. En este punto el arnés llega en 07; corré lint+typecheck y grep tokens. Corregí regresiones primero.

OBJETIVO
- 7 componentes en src/components/ui/ con contrato estándar (props variant/size, 4 estados, a11y), consumiendo solo tokens semánticos, funcionando en ambos temas.

PAYLOAD — contratos EXACTOS
CMP-01 Button (Button.tsx): props {variant?:'primary'|'secondary'|'ghost'; size?:'sm'|'base'|'lg'; loading?:boolean; asChild?:boolean} extends button attrs.
  primary: bg-primary text-primary-foreground; secondary: bg-secondary text-secondary-foreground; ghost: hover:bg-muted text-foreground.
  focus-visible: ring-2 ring-ring ring-offset-2 ring-offset-background. active: scale-[0.98]. disabled: opacity-50 pointer-events-none. loading: spinner (lucide Loader2 anim-spin) + label, aria-busy, disabled.
  size lg ≥48px alto (h-12), base h-11 (44px), sm h-9. <button> real. asChild vía Radix Slot para usarlo como <a>.
CMP-02 Badge (Badge.tsx): props {variant:'disponible'|'reservado'|'vendido'|'anuncio'|'neutro'}.
  disponible: bg-success/15 text-success; reservado: bg-warning/15 text-warning; vendido: bg-muted text-neutralStatus; anuncio: bg-primary/15 text-primary; neutro: bg-muted text-muted-foreground.
  Anatomía: <span> punto (•, span rounded-full de color) + texto. text-xs uppercase tracking-wide rounded-full px-2 py-0.5. El estado SIEMPRE por texto, no solo color.
CMP-03 Field (Field.tsx): props {label; name; type?:'text'|'tel'|'email'|'textarea'|'checkbox'; error?; hint?; required?} + input attrs.
  Estructura: <label htmlFor> → control → hint/error. error: border-destructive, mensaje text-destructive con role="alert", aria-invalid, aria-describedby. checkbox: label a la derecha. textarea variante. required real.
CMP-06 Skeleton (Skeleton.tsx): props {variant?:'card'|'text'|'image'; className?}. bg-muted rounded, shimmer por ANM-11 (se conecta luego; por ahora clase animate-pulse o placeholder de shimmer). aria-hidden.
CMP-10 Avatar (Avatar.tsx): envuelve src/lib/assets/Avatar (AST-08). props {seed,nombre,size?}. rounded-full, aria-label.
CMP-12 Card (Card.tsx): bg-card border border-border rounded-lg shadow-sm, padding escala (p-4/p-6). Subcomponentes CardHeader/CardBody/CardFooter opcionales. Hover (cuando prop interactive): shadow-md.
CMP-19 PriceTag (PriceTag.tsx): props {precio:number; size?:'lg'|'h3'}. Usa formatPrecio; font-variant-numeric tabular-nums (clase tabular-nums o util). aria-label={`Precio: ${formatted}`}. Sin decimales, símbolo $.

INSTRUCCIONES
1. Si shadcn no está inicializado, generá los primitivos manualmente sobre Radix (no dependas del CLI si complica). Instalá @radix-ui/react-slot si hace falta (fijá versión). Registrá cualquier dependencia nueva en CLAUDE.md §5.
2. Implementá los 7 con cva o helper propio para variantes (si usás class-variance-authority, fijá versión). cn() de utils.
3. 4 estados en Button y Field; target ≥44px en clicables.
4. Ampliá _dev/assets (o creá _dev/ui) como kitchen-sink: cada componente en todas sus variantes/estados, en ambos temas.
5. lint + typecheck 0; grep tokens limpio (sin hex, sin arbitrarios con unidad — usá h-11/h-12 no h-[44px]).

QUÉ NO HACER
- Lista blanca: src/components/ui/{Button,Badge,Field,Skeleton,Avatar,Card,PriceTag}.tsx, src/app/(frontend)/_dev/ui/page.tsx.
- PROHIBIDO: valores arbitrarios con unidad (usá la escala; excepción documentada solo si imprescindible), hex en className, style inline con literales, agregar deps fuera de radix-slot/cva, 'use client' salvo que un componente lo necesite (estos son RSC-safe salvo interacción; Button/Field pueden ser server salvo que manejen estado — mantené client solo si imprescindible), tocar (payload)/collections.

CRITERIO DE ACEPTACIÓN
- Kitchen-sink muestra los 7 con todas las variantes en dark y light. lint+typecheck 0, tokens limpio.
- Button: hover/focus-visible/active/disabled/loading visibles. Badge por texto+punto. Field con error accesible.
- CLAUDE.md §3 (librería base), §5 (deps nuevas), §8. Commit: `git commit -m "Step 006: ui-base"`.

RUNBOOK
- focus-visible no se ve → asegurá ring-offset-background y que no haya outline-none sin reemplazo.
- Radix Slot type error con asChild → tipá props con ComponentPropsWithoutRef y usá Slot condicional.
- h-[44px] marcado → cambiá a h-11 (44px) de la escala.
- Badge solo color (falla regla) → agregá el punto + texto.
- ANTI-THRASHING: máx 3 intentos.

AUTOVALIDACIÓN Y CIERRE
- Checklist visual: 7 componentes, todas las variantes/estados, 2 temas; foco visible; targets ≥44px. lint+typecheck 0, tokens limpio. CLAUDE.md actualizado. Commit exacto. Reporte honesto.
