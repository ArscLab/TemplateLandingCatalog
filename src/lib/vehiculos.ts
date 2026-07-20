import { vehiculos, type Vehiculo } from "@/content/vehiculos";

export function getAllVehiculos(): Vehiculo[] {
  return vehiculos;
}

export function getVehiculoBySlug(slug: string): Vehiculo | undefined {
  return vehiculos.find((v) => v.slug === slug);
}

export function getDestacados(): Vehiculo[] {
  return vehiculos.filter((v) => v.destacado);
}

export function getRelacionados(v: Vehiculo, n: number = 3): Vehiculo[] {
  const precioTolerance = v.precio * 0.15;
  const precioMin = v.precio - precioTolerance;
  const precioMax = v.precio + precioTolerance;

  const relacionados = vehiculos.filter(
    (veh) =>
      veh.id !== v.id &&
      (veh.marca === v.marca ||
        (veh.precio >= precioMin && veh.precio <= precioMax))
  );

  return relacionados.slice(0, n);
}

export interface FilterParams {
  marca?: string[];
  estado?: string[];
  transmision?: string[];
  precioMin?: number;
  precioMax?: number;
  anioMin?: number;
  anioMax?: number;
  orden?: string;
}

export function filterVehiculos(params: FilterParams): Vehiculo[] {
  let resultado = [...vehiculos];

  if (params.marca && params.marca.length > 0) {
    resultado = resultado.filter((v) => params.marca!.includes(v.marca));
  }

  if (params.estado && params.estado.length > 0) {
    resultado = resultado.filter((v) => params.estado!.includes(v.estado));
  }

  if (params.transmision && params.transmision.length > 0) {
    resultado = resultado.filter((v) =>
      params.transmision!.includes(v.transmision)
    );
  }

  if (params.precioMin !== undefined) {
    resultado = resultado.filter((v) => v.precio >= params.precioMin!);
  }

  if (params.precioMax !== undefined) {
    resultado = resultado.filter((v) => v.precio <= params.precioMax!);
  }

  if (params.anioMin !== undefined) {
    resultado = resultado.filter((v) => v.anio >= params.anioMin!);
  }

  if (params.anioMax !== undefined) {
    resultado = resultado.filter((v) => v.anio <= params.anioMax!);
  }

  if (params.orden) {
    if (params.orden === "precio-asc") {
      resultado.sort((a, b) => a.precio - b.precio);
    } else if (params.orden === "precio-desc") {
      resultado.sort((a, b) => b.precio - a.precio);
    } else if (params.orden === "anio-asc") {
      resultado.sort((a, b) => a.anio - b.anio);
    } else if (params.orden === "anio-desc") {
      resultado.sort((a, b) => b.anio - a.anio);
    } else if (params.orden === "km-asc") {
      resultado.sort((a, b) => a.kilometraje - b.kilometraje);
    }
  }

  return resultado;
}

export function getAllSlugs(): string[] {
  return vehiculos.map((v) => v.slug);
}
