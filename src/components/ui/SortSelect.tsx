"use client";

import { useId, type ChangeEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { catalogoOrdenLabel, catalogoOrdenOpciones } from "@/content/vehiculos";
import { trackEvent } from "@/lib/analytics";

const selectClasses =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground transition-colors duration-base hover:border-ring focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:border-ring disabled:cursor-not-allowed disabled:opacity-50";

/* SEC-09 — SortSelect (TXT-092). El orden vive en la URL (?orden=): un <select>
   real cuyo valor lee de searchParams y cuyo onChange hace router.replace
   (no push → no llena el historial; scroll:false → sin salto). El server
   re-renderiza y `filterVehiculos` reordena. La opción vacía ("Recomendados")
   quita el parámetro. */
export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const id = useId();
  const current = searchParams.get("orden") ?? "";

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("orden", value);
    else params.delete("orden");

    trackEvent("filter_apply", { filtro: "orden", valor: value || null });

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="shrink-0 text-muted-foreground">
        {catalogoOrdenLabel}
      </label>
      <select id={id} value={current} onChange={handleChange} className={selectClasses}>
        <option value="">Recomendados</option>
        {catalogoOrdenOpciones.map((opcion) => (
          <option key={opcion.value} value={opcion.value}>
            {opcion.label}
          </option>
        ))}
      </select>
    </div>
  );
}
