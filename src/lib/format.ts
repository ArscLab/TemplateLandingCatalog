export function formatPrecio(n: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatKm(n: number): string {
  return `${new Intl.NumberFormat("es-MX").format(n)} km`;
}
