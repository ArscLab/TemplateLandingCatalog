# Blueprint 1: Sistema para Autolotes (Catálogo Visual)

- **Producto:** Catálogo visual interactivo para inventario de vehículos.
- **Nicho:** Autolotes y venta de vehículos usados.
- **Pitch:** "Vende más rápido con un catálogo interactivo. Tus clientes filtran y consultan por WhatsApp al instante."
- **Problema que Resuelves:** El vendedor pierde tiempo respondiendo "sí, todavía lo tengo" o "este es el kilometraje".
- **Estructura en Payload (PostgreSQL):**
  - **Colección Vehiculos:** Marca (Relación), Modelo (Texto), Año (Número), Precio (Número), Kilometraje (Número), Transmisión (Select: Manual/Automática).
  - **Campo Clave:** Estado (Select: Disponible, Reservado, Vendido) - vital para actualizar stock desde el celular.
  - **Galería:** Array de imágenes (Upload) fuertemente integrado con optimización.
- **UX Frontend (Next.js):** Buscador prominente. Al entrar al detalle, el botón de acción dice "Consultar por este vehículo". Todo es Server-First. Los filtros usan parámetros URL (`?marca=toyota&precio=alto`) haciéndolo indexable. Solo el botón de WhatsApp es interactivo.
- **Modelo de Monetización:**
  - Venta de Instalación: $500 - $800 por configurar sistema, colores de marca y capacitación.
  - Mantenimiento Mensual: $30 - $50/mes por hosting y mantenimiento.
- **Arquetipo 1: Catálogo Visual (Product-Led):** Enfoque en imágenes muy grandes, sistema de filtros lateral, y ruta de detalle (`/producto/[slug]`) impecable. 
- **Otras ideas de este Arquetipo:** Bienes Raíces (Inmobiliarias), Operadores de Turismo, Alquiler de Vestidos, Boutiques Independientes, Joyerías, Muebles a Medida, Ópticas, Bicicletas, Alquiler de Maquinaria, Equipos Audiovisuales, Repuestos Automotrices, Electrodomésticos Reacondicionados, Cortinas, Viveros, Criadores Éticos, Sillas Ergonómicas, Calzado Ortopédico, Transportes Privados, Ensamblaje de Computadoras.
