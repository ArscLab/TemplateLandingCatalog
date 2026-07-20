export type Feature = {
  id: string;
  icono: string;
  titulo: string;
  texto: string;
};

export const featuresTitulo = "Por qué elegir Vértice"; // TXT-040

export const features: Feature[] = [
  {
    id: "f-01",
    icono: "RefreshCw",
    titulo: "Stock siempre real", // TXT-041
    texto: "Cada auto muestra si está disponible, reservado o vendido. Sin pérdidas de tiempo.", // TXT-042
  },
  {
    id: "f-02",
    icono: "Eye",
    titulo: "Datos transparentes", // TXT-043
    texto: "Kilometraje, año y transmisión reales en cada ficha. Lo que ves es lo que hay.", // TXT-044
  },
  {
    id: "f-03",
    icono: "MessageCircle",
    titulo: "Atención directa", // TXT-045
    texto: "Hablas con un asesor por WhatsApp, no con un call center.", // TXT-046
  },
  {
    id: "f-04",
    icono: "ShieldCheck",
    titulo: "Unidades verificadas", // TXT-047
    texto: "Revisamos mecánica y documentación antes de publicar cada auto.", // TXT-048
  },
];
