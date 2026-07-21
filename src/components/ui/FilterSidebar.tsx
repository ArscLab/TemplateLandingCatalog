"use client";

import { useEffect, useId, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { marcas } from "@/content/marcas";
import {
  catalogoFiltroLabels,
  catalogoLimpiarFiltros,
  estadoLabels,
  transmisionLabels,
} from "@/content/vehiculos";
import { Button } from "@/components/ui/Button";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/* CMP-15 — FilterSidebar (SEC-09). El estado de los filtros VIVE EN LA URL
   (searchParams), nunca en client-state local: cada control lee de
   useSearchParams y al cambiar hace router.replace(pathname+'?'+params,
   {scroll:false}) → el server re-renderiza y `filterVehiculos` filtra. `replace`
   (no push) evita llenar el historial; `scroll:false` evita el salto al tope.
   Así las URLs son compartibles e indexables (server-first, mitiga R5).
   Grupos: Marca/Estado/Transmisión (checkbox múltiple → ?key=a&key=b),
   Precio/Año (rango min/max → ?precioMin&precioMax / ?anioMin&anioMax).
   A11y: cada grupo es <fieldset>/<legend> con checkboxes reales asociados a su
   <label>; el contador (CMP ResultsCount) anuncia el total vía aria-live. */

type ParamsMutator = {
  searchParams: URLSearchParams;
  commit: (params: URLSearchParams, filtro: string, valor: unknown) => void;
};

function useFilterParams(): ParamsMutator {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const commit = (params: URLSearchParams, filtro: string, valor: unknown) => {
    trackEvent("filter_apply", { filtro, valor });
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return { searchParams, commit };
}

const checkboxClasses =
  "h-4 w-4 shrink-0 rounded-sm border border-input bg-background text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const optionRowClasses =
  "flex cursor-pointer items-center gap-2 rounded-md px-1 py-1.5 text-sm text-muted-foreground transition-colors duration-base hover:text-foreground";

const numberInputClasses =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground transition-colors duration-base hover:border-ring focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/* Grupo de checkboxes múltiples: togglea `value` en el param `paramKey`. */
function CheckboxGroup({
  legend,
  paramKey,
  opciones,
  searchParams,
  commit,
}: {
  legend: string;
  paramKey: string;
  opciones: { value: string; label: string }[];
} & ParamsMutator) {
  const seleccionados = searchParams.getAll(paramKey);
  const uid = useId();

  function onToggle(value: string, checked: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    const actuales = params.getAll(paramKey);
    params.delete(paramKey);
    const siguientes = checked
      ? [...actuales, value]
      : actuales.filter((v) => v !== value);
    for (const v of siguientes) params.append(paramKey, v);
    commit(params, paramKey, checked ? value : null);
  }

  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1 text-sm font-semibold text-foreground">{legend}</legend>
      <ul className="flex flex-col gap-0.5">
        {opciones.map((opcion) => {
          const inputId = `${uid}-${opcion.value}`;
          return (
            <li key={opcion.value}>
              <label htmlFor={inputId} className={optionRowClasses}>
                <input
                  id={inputId}
                  type="checkbox"
                  name={paramKey}
                  value={opcion.value}
                  checked={seleccionados.includes(opcion.value)}
                  onChange={(e) => onToggle(opcion.value, e.target.checked)}
                  className={checkboxClasses}
                />
                <span>{opcion.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

/* Grupo de rango numérico (min/max). Estado local para tipear sin que cada
   tecla escriba en la URL; commit al salir del campo (blur) o con Enter. Se
   re-sincroniza si el param cambia por fuera (p. ej. "Limpiar filtros"). */
function RangeGroup({
  legend,
  keyMin,
  keyMax,
  labelMin,
  labelMax,
  placeholderMin,
  placeholderMax,
  searchParams,
  commit,
}: {
  legend: string;
  keyMin: string;
  keyMax: string;
  labelMin: string;
  labelMax: string;
  placeholderMin: string;
  placeholderMax: string;
} & ParamsMutator) {
  const urlMin = searchParams.get(keyMin) ?? "";
  const urlMax = searchParams.get(keyMax) ?? "";
  const [localMin, setLocalMin] = useState(urlMin);
  const [localMax, setLocalMax] = useState(urlMax);
  const uid = useId();

  useEffect(() => setLocalMin(urlMin), [urlMin]);
  useEffect(() => setLocalMax(urlMax), [urlMax]);

  function commitField(key: string, value: string) {
    const limpio = value.trim();
    if ((searchParams.get(key) ?? "") === limpio) return; // sin cambios
    const params = new URLSearchParams(searchParams.toString());
    if (limpio === "") params.delete(key);
    else params.set(key, limpio);
    commit(params, key, limpio || null);
  }

  function onEnter(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") event.currentTarget.blur();
  }

  const idMin = `${uid}-min`;
  const idMax = `${uid}-max`;

  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1 text-sm font-semibold text-foreground">{legend}</legend>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <label htmlFor={idMin} className="sr-only">
            {labelMin}
          </label>
          <input
            id={idMin}
            type="number"
            inputMode="numeric"
            aria-label={labelMin}
            placeholder={placeholderMin}
            value={localMin}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setLocalMin(e.target.value)}
            onBlur={() => commitField(keyMin, localMin)}
            onKeyDown={onEnter}
            className={numberInputClasses}
          />
        </div>
        <span aria-hidden="true" className="text-muted-foreground">
          –
        </span>
        <div className="flex-1">
          <label htmlFor={idMax} className="sr-only">
            {labelMax}
          </label>
          <input
            id={idMax}
            type="number"
            inputMode="numeric"
            aria-label={labelMax}
            placeholder={placeholderMax}
            value={localMax}
            onBlur={() => commitField(keyMax, localMax)}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setLocalMax(e.target.value)}
            onKeyDown={onEnter}
            className={numberInputClasses}
          />
        </div>
      </div>
    </fieldset>
  );
}

/* Contenido compartido por el sidebar desktop y el drawer mobile. */
function FilterControls() {
  const router = useRouter();
  const pathname = usePathname();
  const { searchParams, commit } = useFilterParams();

  const hayFiltros = ["marca", "estado", "transmision", "precioMin", "precioMax", "anioMin", "anioMax"].some(
    (k) => searchParams.has(k),
  );

  function limpiar() {
    trackEvent("filter_apply", { filtro: "limpiar", valor: null });
    // Conserva el orden (?orden) si estaba activo; sólo borra filtros.
    const orden = searchParams.get("orden");
    const qs = orden ? `orden=${orden}` : "";
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-6">
      <CheckboxGroup
        legend={catalogoFiltroLabels.marca}
        paramKey="marca"
        opciones={marcas.map((m) => ({ value: m.id, label: m.nombre }))}
        searchParams={searchParams}
        commit={commit}
      />
      <CheckboxGroup
        legend={catalogoFiltroLabels.estado}
        paramKey="estado"
        opciones={Object.entries(estadoLabels).map(([value, label]) => ({ value, label }))}
        searchParams={searchParams}
        commit={commit}
      />
      <CheckboxGroup
        legend={catalogoFiltroLabels.transmision}
        paramKey="transmision"
        opciones={Object.entries(transmisionLabels).map(([value, label]) => ({ value, label }))}
        searchParams={searchParams}
        commit={commit}
      />
      <RangeGroup
        legend="Precio"
        keyMin="precioMin"
        keyMax="precioMax"
        labelMin="Precio mínimo"
        labelMax="Precio máximo"
        placeholderMin="Mín"
        placeholderMax="Máx"
        searchParams={searchParams}
        commit={commit}
      />
      <RangeGroup
        legend="Año"
        keyMin="anioMin"
        keyMax="anioMax"
        labelMin="Año mínimo"
        labelMax="Año máximo"
        placeholderMin="Desde"
        placeholderMax="Hasta"
        searchParams={searchParams}
        commit={commit}
      />
      <Button
        variant="secondary"
        size="sm"
        onClick={limpiar}
        disabled={!hayFiltros}
        className="w-fit"
      >
        {catalogoLimpiarFiltros}
      </Button>
    </div>
  );
}

/* Sidebar desktop: sticky bajo la navbar, oculto en mobile. */
export function FilterSidebar({ className }: { className?: string }) {
  return (
    <aside
      aria-label="Filtros"
      className={cn("hidden lg:block lg:sticky lg:top-24 lg:self-start", className)}
    >
      <FilterControls />
    </aside>
  );
}

/* Drawer mobile (CMP-04 / ANM-04): botón "Filtros" que abre un Dialog de Radix
   (focus trap, Esc, cierre por overlay y restauración de foco nativos). Entra
   con spring translateX desde la derecha; `forceMount` + AnimatePresence animan
   también la salida. Oculto en desktop (lg:hidden). */
export function FilterDrawer({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("lg:hidden", className)}>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button variant="secondary" size="base" aria-expanded={open}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filtros
          </Button>
        </Dialog.Trigger>

        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-overlay bg-background/70 backdrop-blur"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 34 }}
                  className="fixed inset-y-0 right-0 z-modal flex w-full max-w-xs flex-col gap-6 overflow-y-auto border-l border-border bg-background p-6 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="text-h3 text-foreground">Filtros</Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Cerrar filtros"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors duration-base hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <FilterControls />
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  );
}
