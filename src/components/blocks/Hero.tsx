import Link from "next/link";
import type {
  Announcement,
  Hero as HeroGlobal,
  Marca,
  SearchRangosAnio,
  SearchRangosPrecio,
  Vehiculo,
} from "@/payload-types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VehicleRender } from "@/lib/assets/VehicleRender";
import { HeroAtmosphere } from "@/lib/assets/HeroAtmosphere";
import { QuickSearch } from "@/components/ui/QuickSearch";
import { Reveal } from "@/components/blocks/Reveal";

type HeroProps = {
  hero: HeroGlobal;
  announcement: Announcement;
  vehiculoDestacado: Vehiculo;
  anioRangos: SearchRangosAnio[];
  precioRangos: SearchRangosPrecio[];
  marcas: Marca[];
};

/* SEC-01 — Hero (skin final). VehicleRender destacado grande sobre
   HeroAtmosphere; H1 display fluido; QuickSearch funcional (CMP-14) que navega
   a /vehiculos?... El contenido usa `Reveal eager`: al ser above-the-fold pinta
   VISIBLE desde el SSR (sin gating opacity:0) para no retrasar el LCP hasta la
   hidratación de Framer. Above-the-fold a 1440×900: badge + H1 + subheadline + CTAs +
   los 3 campos del buscador quedan visibles sin scroll; el render puede
   recortarse. Mobile: apilado. md+: 58/42 con el render a la derecha. */
export function Hero({ hero, announcement, vehiculoDestacado, anioRangos, precioRangos, marcas }: HeroProps) {
  const media = vehiculoDestacado.galeria[0];
  // TXT-001 — badge desde announcement si está activo; si no, el del hero.
  const badgeTexto = announcement.activo ? announcement.texto : hero.badge;

  return (
    <section className="relative overflow-hidden border-b border-border">
      <HeroAtmosphere />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 md:grid-cols-12 md:gap-8 md:px-8 md:py-16 lg:py-20">
        <Reveal eager className="flex flex-col gap-5 md:col-span-7 md:gap-6">
          <Badge variant="anuncio" className="w-fit">
            {badgeTexto}
          </Badge>
          <h1 className="text-balance text-h1-fluid text-foreground">{hero.headline}</h1>
          <p className="max-w-xl text-pretty text-lg text-muted-foreground">
            {hero.subheadline}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/vehiculos">{hero.ctaPrimario}</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="#como-funciona">{hero.ctaSecundario}</Link>
            </Button>
          </div>

          <QuickSearch
            labels={hero.quickSearch}
            anioRangos={anioRangos}
            precioRangos={precioRangos}
            marcas={marcas}
          />
        </Reveal>

        <Reveal eager className="md:col-span-5">
          {media && (
            <VehicleRender
              carroceria={media.carroceria}
              color={media.color}
              seed={media.seed}
              alt={media.alt}
              className="mx-auto w-full max-w-md shadow-lg md:max-w-none"
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}
