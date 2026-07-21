#!/bin/bash

# Asegurarse de estar en el directorio del script
cd "$(dirname "$0")"

# Instalar dependencias si no está la carpeta node_modules
if [ ! -d "node_modules" ]; then
  echo "Instalando dependencias..."
  npm install
fi

echo "Iniciando el servidor local de Next.js..."
npm run dev
