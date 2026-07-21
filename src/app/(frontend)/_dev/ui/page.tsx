import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Field } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { Avatar } from "@/components/ui/Avatar";
import { Card, CardHeader, CardBody, CardFooter } from "@/components/ui/Card";
import { PriceTag } from "@/components/ui/PriceTag";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/* Página TEMPORAL de verificación de la librería UI base (paso 06). No forma
   parte del sitio público: vive bajo `_dev/` para inspección manual en dev.
   Kitchen-sink: cada componente en todas sus variantes/estados, ambos temas. */

export default function DevUiPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-12 md:px-8">
      <header className="flex flex-col gap-4">
        <h1 className="text-h1-fluid text-foreground">Librería UI base · Paso 06</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Kitchen-sink de los 7 componentes canónicos (Button, Badge, Field, Skeleton,
          Avatar, Card, PriceTag). Alterná el tema y revisá foco por teclado.
        </p>
        <ThemeToggle />
      </header>

      {/* CMP-01 — Button */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-01 · Button</h2>
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="sm">Small (h-9)</Button>
            <Button size="base">Base (h-11)</Button>
            <Button size="lg">Large (h-12)</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button loading>Cargando</Button>
            <Button disabled>Deshabilitado</Button>
            <Button asChild>
              <a href="#cmp-01">Como enlace (asChild)</a>
            </Button>
          </div>
        </div>
      </section>

      {/* CMP-02 — Badge */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-02 · Badge</h2>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-6">
          <Badge variant="disponible">Disponible</Badge>
          <Badge variant="reservado">Reservado</Badge>
          <Badge variant="vendido">Vendido</Badge>
          <Badge variant="anuncio">Anuncio</Badge>
          <Badge variant="neutro">Neutro</Badge>
        </div>
      </section>

      {/* CMP-03 — Field */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-03 · Field</h2>
        <div className="grid grid-cols-1 gap-6 rounded-lg border border-border bg-card p-6 md:grid-cols-2">
          <Field label="Nombre" name="nombre" required hint="Como figura en tu identificación" />
          <Field label="Teléfono" name="telefono" type="tel" placeholder="+52 55 0000 0000" />
          <Field
            label="Correo"
            name="correo"
            type="email"
            error="Ingresá un correo válido"
            defaultValue="no-valido"
          />
          <Field label="Mensaje" name="mensaje" type="textarea" placeholder="Contanos qué buscás" />
          <Field label="Acepto ser contactado" name="acepto" type="checkbox" required />
        </div>
      </section>

      {/* CMP-06 — Skeleton */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-06 · Skeleton</h2>
        <div className="flex flex-wrap items-start gap-6 rounded-lg border border-border bg-card p-6">
          <Skeleton variant="card" className="w-64" />
          <div className="flex w-64 flex-col gap-2">
            <Skeleton variant="text" />
            <Skeleton variant="text" className="w-3/4" />
            <Skeleton variant="text" className="w-1/2" />
          </div>
          <Skeleton variant="image" className="w-64" />
        </div>
      </section>

      {/* CMP-10 — Avatar */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-10 · Avatar</h2>
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-6">
          <Avatar seed="ana-lopez" nombre="Ana López" size="sm" />
          <Avatar seed="bruno-diaz" nombre="Bruno Díaz" size="md" />
          <Avatar seed="carla-ruiz" nombre="Carla Ruiz" size="lg" />
        </div>
      </section>

      {/* CMP-12 — Card */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-12 · Card</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <h3 className="text-h3 text-foreground">Card estática</h3>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-muted-foreground">Sin interacción, padding base.</p>
            </CardBody>
            <CardFooter>
              <Button size="sm">Acción</Button>
            </CardFooter>
          </Card>
          <Card interactive padding="sm">
            <CardHeader>
              <h3 className="text-h3 text-foreground">Card interactiva</h3>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-muted-foreground">Hover: sombra más pronunciada.</p>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* CMP-19 — PriceTag */}
      <section className="flex flex-col gap-4">
        <h2 className="text-h2 text-foreground">CMP-19 · PriceTag</h2>
        <div className="flex flex-wrap items-center gap-6 rounded-lg border border-border bg-card p-6">
          <PriceTag precio={289000} size="lg" />
          <PriceTag precio={1250000} size="h3" />
        </div>
      </section>
    </main>
  );
}
