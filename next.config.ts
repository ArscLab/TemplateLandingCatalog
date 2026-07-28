import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

// Config de Fase 1: sin opciones custom (Next 16 usa defaults). Payload la envuelve
// para inyectar su runtime del admin sin alterar el comportamiento del frontend.
const nextConfig: NextConfig = {}

export default withPayload(nextConfig)
