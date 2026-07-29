'use client'

/*
 * Botón de export CSV para la vista lista de `leads` (Payload admin).
 * Hoja cliente registrada en `Leads.admin.components.beforeListTable`.
 *
 * Solo se renderiza dentro del panel autenticado de Payload, de modo que
 * únicamente lo ven usuarios con sesión. La descarga apunta al endpoint
 * protegido `/api/leads/export-csv` (DENTRO de (payload)): reenvía los
 * filtros activos (`?where[...]`) leídos de la URL de la lista, y la cookie
 * httpOnly `payload-token` viaja sola en la petición GET same-origin.
 *
 * Estilos: sistema de Payload (`@payloadcms/ui`), nunca el Tailwind del sitio.
 */
import { Button } from '@payloadcms/ui'
import React from 'react'

export function ExportLeadsButton() {
  const handleExport = React.useCallback(() => {
    // `window.location.search` incluye el `where` que arma el panel de filtros
    // (formType, status, rango createdAt). El endpoint solo usa ese `where`.
    const query = typeof window !== 'undefined' ? window.location.search : ''
    const href = `/api/leads/export-csv${query}`
    const link = document.createElement('a')
    link.href = href
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [])

  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      <Button
        buttonStyle="secondary"
        size="small"
        icon="chevron"
        iconPosition="right"
        onClick={handleExport}
      >
        Exportar CSV (filtros aplicados)
      </Button>
    </div>
  )
}
