"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  quickSearchLabels,
  quickSearchAnioRangos,
  quickSearchPrecioRangos,
} from "@/content/hero";
import { marcas } from "@/content/marcas";
import { Button } from "@/components/ui/Button";
import { trackEvent } from "@/lib/analytics";

const selectClasses =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-base text-foreground transition-colors duration-base hover:border-ring focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:border-ring disabled:cursor-not-allowed disabled:opacity-50";

const labelClasses = "text-xs font-medium text-muted-foreground";

/* CMP-14 — QuickSearch. Buscador funcional del Hero: 3 selects (Marca, rango de
   Año, rango de Precio) + botón. Al enviar (click o Enter) construye la query
   del catálogo (marca, anioMin/anioMax, precioMin/precioMax), dispara el evento
   search_submit y navega con router.push. Permite enviar vacío ("ver todo").
   Cada control cubre sus 4 estados (hover/focus-visible/active/disabled). */
export function QuickSearch() {
  const router = useRouter();
  const uid = useId();
  const marcaId = `${uid}-marca`;
  const anioId = `${uid}-anio`;
  const precioId = `${uid}-precio`;

  const [marca, setMarca] = useState("");
  const [anio, setAnio] = useState("");
  const [precio, setPrecio] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    if (marca) params.set("marca", marca);

    const anioRango = quickSearchAnioRangos.find((r) => r.value === anio);
    if (anioRango?.anioMin !== undefined) params.set("anioMin", String(anioRango.anioMin));
    if (anioRango?.anioMax !== undefined) params.set("anioMax", String(anioRango.anioMax));

    const precioRango = quickSearchPrecioRangos.find((r) => r.value === precio);
    if (precioRango?.precioMin !== undefined)
      params.set("precioMin", String(precioRango.precioMin));
    if (precioRango?.precioMax !== undefined)
      params.set("precioMax", String(precioRango.precioMax));

    trackEvent("search_submit", {
      marca: marca || null,
      anio: anio || null,
      precio: precio || null,
    });

    const qs = params.toString();
    router.push(qs ? `/vehiculos?${qs}` : "/vehiculos");
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={quickSearchLabels.boton}
      className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-card/80 p-4 backdrop-blur sm:flex sm:items-end sm:gap-3"
    >
      <div className="col-span-2 flex flex-col gap-1.5 sm:flex-1">
        <label htmlFor={marcaId} className={labelClasses}>
          {quickSearchLabels.marca}
        </label>
        <select
          id={marcaId}
          value={marca}
          onChange={(e) => setMarca(e.target.value)}
          className={selectClasses}
        >
          <option value="">{quickSearchLabels.marcaPlaceholder}</option>
          {marcas.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5 sm:flex-1">
        <label htmlFor={anioId} className={labelClasses}>
          {quickSearchLabels.anio}
        </label>
        <select
          id={anioId}
          value={anio}
          onChange={(e) => setAnio(e.target.value)}
          className={selectClasses}
        >
          <option value="">{quickSearchLabels.anioPlaceholder}</option>
          {quickSearchAnioRangos.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5 sm:flex-1">
        <label htmlFor={precioId} className={labelClasses}>
          {quickSearchLabels.precio}
        </label>
        <select
          id={precioId}
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          className={selectClasses}
        >
          <option value="">{quickSearchLabels.precioPlaceholder}</option>
          {quickSearchPrecioRangos.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" size="lg" className="col-span-2 sm:col-span-1 sm:w-auto">
        <Search className="h-5 w-5" aria-hidden="true" />
        {quickSearchLabels.boton}
      </Button>
    </form>
  );
}
