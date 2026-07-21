import { Calendar, Car, Gauge, Settings2, type LucideIcon } from "lucide-react";
import {
  catalogoFiltroLabels,
  estadoLabels,
  specLabelAnio,
  specLabelKilometraje,
  specLabelMarca,
  specLabelTransmision,
  transmisionLabels,
  type Vehiculo,
} from "@/content/vehiculos";
import { Badge } from "@/components/ui/Badge";
import { formatKm } from "@/lib/format";

/* CMP-18 — SpecList. Ficha técnica del vehículo como <dl> semántico (dt/dd):
   cada fila lleva icono lucide + etiqueta (dt) + valor (dd). `tabular-nums` en
   km y año para que los números no "salten". RSC puro (sin interacción). El
   estado se comunica por texto vía Badge (CMP-02), nunca sólo por color. */

type Fila = {
  icon: LucideIcon;
  label: string;
  value: string;
  tabular?: boolean;
};

export function SpecList({
  vehiculo,
  marcaNombre,
}: {
  vehiculo: Vehiculo;
  marcaNombre: string;
}) {
  const filas: Fila[] = [
    {
      icon: Gauge,
      label: specLabelKilometraje,
      value: formatKm(vehiculo.kilometraje),
      tabular: true,
    },
    {
      icon: Settings2,
      label: specLabelTransmision,
      value: transmisionLabels[vehiculo.transmision],
    },
    { icon: Calendar, label: specLabelAnio, value: String(vehiculo.anio), tabular: true },
    { icon: Car, label: specLabelMarca, value: marcaNombre },
  ];

  return (
    <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
      {filas.map((fila) => {
        const Icono = fila.icon;
        return (
          // El <div> hijo directo del <dl> contiene SÓLO <dt> y <dd> (HTML5 + axe
          // definition-list): el icono va dentro del <dt>.
          <div key={fila.label} className="flex items-center justify-between gap-3 bg-card p-4">
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icono className="h-5 w-5 shrink-0" aria-hidden="true" />
              {fila.label}
            </dt>
            <dd
              className={
                fila.tabular
                  ? "text-right text-sm font-medium tabular-nums text-foreground"
                  : "text-right text-sm font-medium text-foreground"
              }
            >
              {fila.value}
            </dd>
          </div>
        );
      })}

      <div className="flex items-center justify-between gap-3 bg-card p-4 sm:col-span-2">
        <dt className="text-xs text-muted-foreground">{catalogoFiltroLabels.estado}</dt>
        <dd>
          <Badge variant={vehiculo.estado} className="w-fit">
            {estadoLabels[vehiculo.estado]}
          </Badge>
        </dd>
      </div>
    </dl>
  );
}
