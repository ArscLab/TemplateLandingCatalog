export type FAQ = {
  id: string;
  pregunta: string;
  respuesta: string;
};

export const faqTitulo = "Preguntas frecuentes";

export const faq: FAQ[] = [
  {
    id: "q-01",
    pregunta: "¿Los precios son negociables?", // TXT-060
    respuesta: "Sí, cada consulta se atiende de forma personal por WhatsApp. Escríbenos por el auto que te interesa.", // TXT-061
  },
  {
    id: "q-02",
    pregunta: "¿Aceptan mi auto como parte de pago?", // TXT-062
    respuesta: "Sí, tomamos tu auto a cuenta. Usa \"Vende tu auto\" y te enviamos una estimación.", // TXT-063
  },
  {
    id: "q-03",
    pregunta: "¿Ofrecen financiación?", // TXT-064
    respuesta: "Trabajamos con distintas opciones de financiación. Consúltanos por el vehículo y te asesoramos.", // TXT-065
  },
  {
    id: "q-04",
    pregunta: "¿El kilometraje es real?", // TXT-066
    respuesta: "Sí. Verificamos cada unidad y publicamos el kilometraje real, sin excepciones.", // TXT-067
  },
  {
    id: "q-05",
    pregunta: "¿Puedo ver el auto antes de comprar?", // TXT-068
    respuesta: "Claro. Agenda una visita por WhatsApp o el formulario y te esperamos en el lote.", // TXT-069
  },
];
