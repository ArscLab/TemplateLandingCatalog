export type Stat = {
  valor: number;
  sufijo: string;
  etiqueta: string;
};

export type Stats = {
  items: Stat[];
};

export const stats: Stats = {
  items: [
    { valor: 300, sufijo: "+", etiqueta: "autos vendidos" }, // TXT-010
    { valor: 12, sufijo: "", etiqueta: "años en el mercado" }, // TXT-011
    { valor: 100, sufijo: "%", etiqueta: "unidades verificadas" }, // TXT-012
    { valor: 4.9, sufijo: "", etiqueta: "calificación de clientes" }, // TXT-013
  ],
};
