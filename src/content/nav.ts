export type NavItem = {
  label: string;
  href: string;
};

export type Nav = {
  items: NavItem[];
  legales: NavItem[];
  ctaWhatsapp: string;
};

export const nav: Nav = {
  items: [
    { label: "Inicio", href: "/" }, // TXT-130
    { label: "Catálogo", href: "/vehiculos" }, // TXT-131
    { label: "Cómo funciona", href: "/#como-funciona" }, // TXT-132
    { label: "Vende tu auto", href: "/#tasacion" }, // TXT-133
    { label: "Contacto", href: "/#contacto" }, // TXT-134
  ],
  legales: [
    { label: "Política de privacidad", href: "/privacidad" }, // TXT-135
    { label: "Términos y condiciones", href: "/terminos" }, // TXT-136
  ],
  ctaWhatsapp: "Consultar", // TXT-007
};
