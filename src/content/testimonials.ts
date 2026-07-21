export type Testimonial = {
  id: string;
  nombre: string;
  ubicacion: string;
  texto: string;
  avatarSeed: string;
  rating: number;
};

export const testimonialsTitulo = "Lo que dicen nuestros clientes"; // SEC-06 título

export const testimonials: Testimonial[] = [
  {
    id: "t-01",
    nombre: "Diego M.", // TXT-050
    ubicacion: "CDMX",
    avatarSeed: "diego-m",
    rating: 5,
    texto: "Consulté un Corolla por WhatsApp y en minutos ya tenía cita. Todo tal cual las fotos.", // TXT-051
  },
  {
    id: "t-02",
    nombre: "Sofía R.", // TXT-052
    ubicacion: "Guadalajara",
    avatarSeed: "sofia-r",
    rating: 5,
    texto: "Me encantó ver el estado real de cada auto. Fui al lote sabiendo exactamente qué ver.", // TXT-053
  },
  {
    id: "t-03",
    nombre: "Carlos T.", // TXT-054
    ubicacion: "Monterrey",
    avatarSeed: "carlos-t",
    rating: 5,
    texto: "Transparentes con el kilometraje y muy rápidos para responder. Compré con confianza.", // TXT-055
  },
];
