export type Step = {
  numero: number;
  icono: string;
  titulo: string;
  texto: string;
};

export type Steps = {
  titulo: string;
  items: Step[];
};

export const steps: Steps = {
  titulo: "Comprar tu auto es simple", // TXT-030
  items: [
    {
      numero: 1,
      icono: "Search",
      titulo: "Busca y filtra", // TXT-031
      texto: "Encuentra el auto ideal por marca, año, precio y kilometraje.", // TXT-032
    },
    {
      numero: 2,
      icono: "ClipboardCheck",
      titulo: "Revisa la ficha", // TXT-033
      texto: "Fotos grandes, datos completos y estado real de cada unidad.", // TXT-034
    },
    {
      numero: 3,
      icono: "MessageCircle",
      titulo: "Consulta por WhatsApp", // TXT-035
      texto: "Un toque y hablas con un asesor sobre ese auto exacto.", // TXT-036
    },
  ],
};
