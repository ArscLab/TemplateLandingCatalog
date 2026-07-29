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

/* Campos mínimos que necesita el filtro/orden — genérico para poder correr
   tanto sobre `content/vehiculos` (Fase 1) como sobre docs de Payload
   (`marca` normalizado a `codigo` por el caller), sin duplicar la lógica. */
type VehiculoFiltrable = {
  marca: string;
  estado: string;
  transmision: string;
  precio: number;
  anio: number;
  kilometraje: number;
};

export function filterVehiculos<T extends VehiculoFiltrable>(
  vehiculos: T[],
  params: FilterParams,
): T[] {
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
