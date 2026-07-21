import { ThemeToggle } from "@/components/ui/ThemeToggle";

/* Página TEMPORAL de verificación de la fundación visual (tokens + tipografía).
   Se reemplaza por el Home real en el paso 08/09. Cada clase es literal para
   que Tailwind la detecte en el escaneo de contenido. */

const swatches: { label: string; cls: string }[] = [
  { label: "background", cls: "bg-background" },
  { label: "foreground", cls: "bg-foreground" },
  { label: "card", cls: "bg-card" },
  { label: "card-foreground", cls: "bg-card-foreground" },
  { label: "popover", cls: "bg-popover" },
  { label: "popover-foreground", cls: "bg-popover-foreground" },
  { label: "muted", cls: "bg-muted" },
  { label: "muted-foreground", cls: "bg-muted-foreground" },
  { label: "primary", cls: "bg-primary" },
  { label: "primary-foreground", cls: "bg-primary-foreground" },
  { label: "secondary", cls: "bg-secondary" },
  { label: "secondary-foreground", cls: "bg-secondary-foreground" },
  { label: "accent", cls: "bg-accent" },
  { label: "accent-foreground", cls: "bg-accent-foreground" },
  { label: "border", cls: "bg-border" },
  { label: "input", cls: "bg-input" },
  { label: "ring", cls: "bg-ring" },
  { label: "destructive", cls: "bg-destructive" },
  { label: "destructive-foreground", cls: "bg-destructive-foreground" },
  { label: "success", cls: "bg-success" },
  { label: "warning", cls: "bg-warning" },
  { label: "neutral-status", cls: "bg-neutral-status" },
];

const typeScale: { label: string; cls: string }[] = [
  { label: "Display · 3.5rem / 700", cls: "text-display" },
  { label: "H1 fluido · clamp(2rem, 5vw, 3.5rem) / 700", cls: "text-h1-fluid" },
  { label: "H1 · 2.5rem / 700", cls: "text-h1" },
  { label: "H2 · 2rem / 600", cls: "text-h2" },
  { label: "H3 · 1.5rem / 600", cls: "text-h3" },
  { label: "Large · 1.25rem / 500", cls: "text-lg" },
  { label: "Base · 1rem / 400", cls: "text-base" },
  { label: "Small · 0.875rem / 400", cls: "text-sm" },
  { label: "XSmall · 0.75rem / 500", cls: "text-xs" },
];

export default function HomePage() {
  return (
    // El landmark <main> lo provee el layout raíz (paso 08); acá sólo el contenido.
    <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 md:px-8">
      <header className="flex flex-col gap-4">
        <h1 className="text-h1-fluid text-foreground">Fundación visual · Catálogo Auto</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Página temporal de verificación de tokens semánticos y escala tipográfica.
          Alterná el tema y recargá para validar el anti-FOUC. Se reemplaza en el paso 08.
        </p>
        <ThemeToggle />
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">Tokens semánticos (22)</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {swatches.map((s) => (
            <li key={s.label} className="flex flex-col gap-2">
              <div
                className={`h-16 w-full rounded-lg border border-border shadow-sm ${s.cls}`}
                aria-hidden="true"
              />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">Escala tipográfica (Space Grotesk)</h2>
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6 text-card-foreground">
          {typeScale.map((t) => (
            <p key={t.label} className={t.cls}>
              {t.label}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
