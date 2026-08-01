import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

// Config de Fase 1: sin opciones custom salvo `output:'standalone'` para el
// empaquetado Docker (§7 CDD) — Next traza el runtime mínimo (server.js) sin alterar
// el render. Payload la envuelve para inyectar su runtime del admin sin tocar el frontend.
const nextConfig: NextConfig = {
  output: 'standalone',
}

export default withPayload(nextConfig)
