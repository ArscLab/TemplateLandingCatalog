export type Site = {
  nombre: string;
  claim: string;
  whatsappNumero: string;
  whatsappMensajeBase: string;
  email: string;
  telefono: string;
  direccion: string;
  horarios: string;
  redes: Array<{ nombre: string; url: string }>;
};

export const site: Site = {
  nombre: "Vértice Automotores", // TXT-120
  claim: "La agencia de autos usados en la que puedes confiar.", // TXT-101
  whatsappNumero: "5215555555555",
  whatsappMensajeBase: "Hola, me interesa el {modelo} (ID {id}) que vi en su catálogo. ¿Sigue disponible?", // TXT-097
  email: "hola@verticeautomotores.com",
  telefono: "+52 55 5555 5555",
  direccion: "Av. Reforma 1234, Ciudad de México", // TXT-102
  horarios: "Lun a Vie 9–19 · Sáb 9–14", // TXT-103
  redes: [],
};
