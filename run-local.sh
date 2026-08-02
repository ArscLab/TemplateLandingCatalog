#!/bin/bash

# Asegurarse de estar en el directorio del script
cd "$(dirname "$0")"

# Función para limpiar/apagar contenedores al detener el script
cleanup() {
  echo -e "\n[!] Deteniendo el entorno local..."
  # Detener el contenedor de PostgreSQL
  docker compose stop postgres
  echo "[✓] Entorno local detenido exitosamente."
  exit 0
}

# Capturar las señales SIGINT (Ctrl+C) y SIGTERM para ejecutar la limpieza
trap cleanup SIGINT SIGTERM

# Asegurar que existe .env
if [ ! -f ".env" ]; then
  echo "[+] Creando .env a partir de .env.example..."
  cp .env.example .env
fi

# Instalar dependencias si no está la carpeta node_modules
if [ ! -d "node_modules" ]; then
  echo "[+] Instalando dependencias..."
  npm install
fi

echo "[+] Levantando la base de datos (PostgreSQL) con Docker..."
docker compose up -d postgres

echo "[+] Generando tipos de Payload..."
npm run generate:types

echo "[+] Sembrando la base de datos (idempotente)..."
npm run seed

echo "[+] Iniciando el servidor local de Next.js..."
npm run dev

# En caso de que npm run dev termine de forma natural, ejecutar limpieza
cleanup
