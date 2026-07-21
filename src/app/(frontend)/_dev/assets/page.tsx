import { Logo } from "@/lib/assets/Logo";
import { HeroAtmosphere } from "@/lib/assets/HeroAtmosphere";
import { VehicleRender, type Carroceria } from "@/lib/assets/VehicleRender";
import { BrandLogo } from "@/lib/assets/BrandLogo";
import { Avatar } from "@/lib/assets/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { marcas } from "@/content/marcas";
import { testimonials } from "@/content/testimonials";

/* Página TEMPORAL de verificación de assets por código (paso 05). No forma parte
   del sitio público: vive bajo `_dev/` para inspección manual en dev. Renderiza
   cada generador determinista. Se retira/ignora en el QA final. */

const carrocerias: Carroceria[] = ["sedan", "suv", "hatchback", "pickup", "coupe"];

// Muestra de colores reales del dato de galería (hex = DATO del vehículo).
const colores: { label: string; hex: string }[] = [
  { label: "Azul", hex: "#1F6FEB" },
  { label: "Rojo", hex: "#B02B2B" },
  { label: "Plata", hex: "#C0C5CC" },
  { label: "Negro", hex: "#0B0D10" },
  { label: "Verde", hex: "#2E7D32" },
  { label: "Blanco", hex: "#E8EAED" },
];

export default function DevAssetsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-12 md:px-8">
      <header className="flex flex-col gap-4">
        <Logo className="text-foreground" />
        <h1 className="text-h1-fluid text-foreground">Assets por código · Paso 05</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Verificación manual de los generadores deterministas (logo, atmósfera,
          renders de vehículo, brand logos, avatares). Alterná el tema y revisá en
          los 3 breakpoints.
        </p>
        <ThemeToggle />
      </header>

      {/* AST-01 — Logo */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">AST-01 · Logo</h2>
        <div className="flex flex-wrap items-center gap-8 rounded-lg border border-border bg-card p-6">
          <Logo className="text-foreground" />
          <Logo className="text-primary" />
          <Logo showWordmark={false} className="text-foreground" />
        </div>
      </section>

      {/* AST-02 — Atmósfera del hero */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">AST-02 · Atmósfera del hero</h2>
        <div className="relative h-72 w-full overflow-hidden rounded-lg border border-border">
          <HeroAtmosphere />
          <div className="relative flex h-full items-center justify-center">
            <p className="text-h3 text-foreground">Contenido del hero encima</p>
          </div>
        </div>
      </section>

      {/* AST-05 — Renders de vehículo */}
      <section className="flex flex-col gap-6">
        <h2 className="text-h2 text-foreground">AST-05 · Renders (5 carrocerías × colores)</h2>
        {carrocerias.map((carroceria) => (
          <div key={carroceria} className="flex flex-col gap-3">
            <h3 className="text-h3 capitalize text-foreground">{carroceria}</h3>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {colores.slice(0, 3).map((c) => (
                <li key={c.hex} className="flex flex-col gap-2">
                  <VehicleRender
                    carroceria={carroceria}
                    color={c.hex}
                    seed={`${carroceria}-${c.hex}`}
                    alt={`Render de ${carroceria} color ${c.label.toLowerCase()}`}
                  />
                  <span className="text-xs text-muted-foreground">
                    {carroceria} · {c.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* AST-07 — Brand logos */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">AST-07 · Brand logos (8 marcas)</h2>
        <ul className="flex flex-wrap gap-4">
          {marcas.map((m) => (
            <li key={m.id}>
              <BrandLogo seed={m.logoSeed} nombre={m.nombre} />
            </li>
          ))}
        </ul>
      </section>

      {/* AST-08 — Avatares */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">AST-08 · Avatares (iniciales + color por seed)</h2>
        <ul className="flex flex-wrap items-center gap-4">
          {testimonials.map((t) => (
            <li key={t.id} className="flex items-center gap-2">
              <Avatar seed={t.avatarSeed} nombre={t.nombre} size="lg" />
              <span className="text-sm text-muted-foreground">{t.nombre}</span>
            </li>
          ))}
          <li className="flex items-center gap-3">
            <Avatar seed="ana-lopez" nombre="Ana López" size="sm" />
            <Avatar seed="bruno-diaz" nombre="Bruno Díaz" size="md" />
            <Avatar seed="carla-ruiz" nombre="Carla Ruiz" size="lg" />
          </li>
        </ul>
      </section>
    </main>
  );
}
