import { getPayload, type CollectionSlug, type Payload, type RequiredDataFromCollectionSlug } from 'payload'

import config from '../payload.config'

import {
  site,
  ogClaim,
  metaHomeTitulo,
  metaHomeDescripcion,
  metaCatalogoTitulo,
  metaCatalogoDescripcion,
  metaDetalleTitulo,
  metaDetalleDescripcion,
  metaGraciasTitulo,
  metaGraciasDescripcion,
  metaPrivacidadTitulo,
  metaTerminosTitulo,
} from '../content/site'
import { nav } from '../content/nav'
import { announcement } from '../content/announcement'
import { legal, legalActualizadoLabel } from '../content/legal'
import { stats } from '../content/stats'
import { hero, quickSearchLabels, quickSearchAnioRangos, quickSearchPrecioRangos } from '../content/hero'
import { marcas } from '../content/marcas'
import { vehiculos } from '../content/vehiculos'
import {
  catalogoDestacadoTitulo,
  catalogoDestacadoLink,
  catalogoDestacadoVacio,
  catalogoChipTodos,
  catalogoChipDisponibles,
  estadoLabels,
  transmisionLabels,
  catalogoTitulo,
  catalogoContador,
  catalogoOrdenLabel,
  catalogoFiltroVacio,
  catalogoLimpiarFiltros,
  catalogoFiltroLabels,
  catalogoOrdenOpciones,
  specLabelMarca,
  specLabelAnio,
  specLabelKilometraje,
  specLabelTransmision,
  detalleCtaWhatsapp,
  detalleCtaVendido,
  relacionadosTitulo,
} from '../content/vehiculos'
import { features, featuresTitulo } from '../content/features'
import { steps } from '../content/steps'
import { testimonials, testimonialsTitulo } from '../content/testimonials'
import { faq, faqTitulo } from '../content/faq'
import {
  contactoCtaTitulo,
  contactoCtaSubtitulo,
  contactoCtaAlternativa,
  tasacionTitulo,
  tasacionSubtitulo,
  frmLabelNombre,
  frmPhNombre,
  frmLabelTelefono,
  frmPhTelefono,
  frmLabelEmail,
  frmPhEmail,
  frmLabelMensaje,
  frmLabelPrivacidad,
  frmErrNombre,
  frmErrTelefono,
  frmErrEmail,
  frmErrRequerido,
  frmErrPrivacidad,
  frmErrAnio,
  frmErrKm,
  frmErrorBanner,
  frmBotonContacto,
  frmBotonEnviando,
  frmTriggerTasacion,
  frmLabelMarcaAuto,
  frmPhMarcaAuto,
  frmLabelModeloAuto,
  frmPhModeloAuto,
  frmLabelAnioAuto,
  frmPhAnioAuto,
  frmLabelKmAuto,
  frmPhKmAuto,
  frmBotonTasacion,
  graciasTitulo,
  graciasTexto,
  graciasCta,
} from '../content/leads'
import { notFoundTitulo, notFoundTexto, errorBoundaryTexto, volverAlInicio } from '../content/errors'

/** Upsert genérico por clave natural — evita duplicados en re-ejecuciones. */
async function upsert<TSlug extends CollectionSlug>(
  payload: Payload,
  collection: TSlug,
  key: string,
  keyValue: string | number,
  data: RequiredDataFromCollectionSlug<TSlug>,
): Promise<number> {
  const existing = await payload.find({
    collection,
    where: { [key]: { equals: keyValue } },
    limit: 1,
    overrideAccess: true,
  })
  const existingDoc = existing.docs[0]
  if (existingDoc) {
    // El overload de `update` espera un tipo DeepPartial con manejo estricto de
    // `exactOptionalPropertyTypes`; `data` ya está tipado en la firma pública de
    // este helper, así que el cast acá es solo para el forwarding interno.
    await payload.update({ collection, id: existingDoc.id, data: data as any, overrideAccess: true })
    return existingDoc.id
  }
  const created = await payload.create({ collection, data, overrideAccess: true })
  return created.id
}

/** Colecciones de contenido que --fresh vacía antes de sembrar (nunca users/leads/media). */
const FRESH_COLLECTIONS: CollectionSlug[] = [
  'vehiculos',
  'marcas',
  'features',
  'steps',
  'testimonials',
  'faq',
  'searchRangosAnio',
  'searchRangosPrecio',
]

const run = async () => {
  const payload = await getPayload({ config })
  const fresh = process.argv.includes('--fresh')

  if (fresh) {
    for (const collection of FRESH_COLLECTIONS) {
      await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
    }
  }

  // 1) admin user (idempotente por email)
  const adminEmail = process.env.PAYLOAD_ADMIN_EMAIL!
  const adminPassword = process.env.PAYLOAD_ADMIN_PASSWORD!
  const users = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  })
  if (!users.docs[0]) {
    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: { email: adminEmail, password: adminPassword, name: 'Administrador', role: 'admin' },
    })
  }

  // 2) globals independientes (patrones {token} derivados mecánicamente de las
  // funciones fuente, no transcritos a mano — ver admin.description de cada campo)
  const metaDetalleTituloPattern = metaDetalleTitulo('{modelo}', '{anio}' as unknown as number)
  const metaDetalleDescripcionPattern = metaDetalleDescripcion(
    '{modelo}',
    '{anio}' as unknown as number,
    '{km}',
    '{transmision}',
  )
  const catalogoContadorPattern = catalogoContador('{n}' as unknown as number)

  await payload.updateGlobal({
    slug: 'site',
    overrideAccess: true,
    data: {
      ...site,
      seo: {
        ogClaim,
        metaHomeTitulo,
        metaHomeDescripcion,
        metaCatalogoTitulo,
        metaCatalogoDescripcion,
        metaDetalleTitulo: metaDetalleTituloPattern,
        metaDetalleDescripcion: metaDetalleDescripcionPattern,
        metaGraciasTitulo,
        metaGraciasDescripcion,
        metaPrivacidadTitulo,
        metaTerminosTitulo,
      },
    },
  })

  await payload.updateGlobal({ slug: 'nav', overrideAccess: true, data: nav })
  await payload.updateGlobal({ slug: 'announcement', overrideAccess: true, data: announcement })

  await payload.updateGlobal({
    slug: 'legal',
    overrideAccess: true,
    data: {
      actualizadoLabel: legalActualizadoLabel,
      privacidad: {
        titulo: legal.privacidad.titulo,
        actualizado: legal.privacidad.actualizado,
        cuerpo: legal.privacidad.cuerpo.map((parrafo) => ({ parrafo })),
      },
      terminos: {
        titulo: legal.terminos.titulo,
        actualizado: legal.terminos.actualizado,
        cuerpo: legal.terminos.cuerpo.map((parrafo) => ({ parrafo })),
      },
    },
  })

  await payload.updateGlobal({ slug: 'trustBar', overrideAccess: true, data: { items: stats.items } })

  await payload.updateGlobal({
    slug: 'sectionHeadings',
    overrideAccess: true,
    data: {
      featuresTitulo,
      stepsTitulo: steps.titulo,
      testimonialsTitulo,
      faqTitulo,
      catalogoDestacadoTitulo,
      catalogoDestacadoLink,
      catalogoDestacadoVacio,
      catalogoTitulo,
      relacionadosTitulo,
      contactoCtaTitulo,
      contactoCtaSubtitulo,
      contactoCtaAlternativa,
      tasacionTitulo,
      tasacionSubtitulo,
    },
  })

  await payload.updateGlobal({
    slug: 'formCopy',
    overrideAccess: true,
    data: {
      frmLabelNombre,
      frmPhNombre,
      frmLabelTelefono,
      frmPhTelefono,
      frmLabelEmail,
      frmPhEmail,
      frmLabelMensaje,
      frmLabelPrivacidad,
      frmErrNombre,
      frmErrTelefono,
      frmErrEmail,
      frmErrRequerido,
      frmErrPrivacidad,
      frmErrAnio,
      frmErrKm,
      frmErrorBanner,
      frmBotonContacto,
      frmBotonEnviando,
      frmTriggerTasacion,
      frmLabelMarcaAuto,
      frmPhMarcaAuto,
      frmLabelModeloAuto,
      frmPhModeloAuto,
      frmLabelAnioAuto,
      frmPhAnioAuto,
      frmLabelKmAuto,
      frmPhKmAuto,
      frmBotonTasacion,
      graciasTitulo,
      graciasTexto,
      graciasCta,
    },
  })

  await payload.updateGlobal({
    slug: 'uiLabels',
    overrideAccess: true,
    data: {
      catalogoContador: catalogoContadorPattern,
      catalogoOrdenLabel,
      catalogoFiltroVacio,
      catalogoLimpiarFiltros,
      catalogoChipTodos,
      catalogoChipDisponibles,
      filtroLabels: catalogoFiltroLabels,
      estadoLabels,
      transmisionLabels,
      specLabelMarca,
      specLabelAnio,
      specLabelKilometraje,
      specLabelTransmision,
      detalleCtaWhatsapp,
      detalleCtaVendido,
      ordenOpciones: catalogoOrdenOpciones,
    },
  })

  await payload.updateGlobal({
    slug: 'errorPages',
    overrideAccess: true,
    data: { notFoundTitulo, notFoundTexto, errorBoundaryTexto, volverAlInicio },
  })

  // 3) marcas (upsert por codigo) — antes que vehiculos
  const marcaIdByCodigo: Record<string, number> = {}
  for (const [i, m] of marcas.entries()) {
    marcaIdByCodigo[m.id] = await upsert(payload, 'marcas', 'codigo', m.id, {
      codigo: m.id,
      nombre: m.nombre,
      logoSeed: m.logoSeed,
      order: i,
    })
  }

  // 4) vehiculos (upsert por slug; marca -> relación por codigo)
  for (const [i, v] of vehiculos.entries()) {
    const marcaId = marcaIdByCodigo[v.marca]
    if (marcaId === undefined) throw new Error(`Marca desconocida para vehículo ${v.slug}: ${v.marca}`)
    await upsert(payload, 'vehiculos', 'slug', v.slug, {
      codigo: v.id,
      slug: v.slug,
      marca: marcaId,
      modelo: v.modelo,
      anio: v.anio,
      precio: v.precio,
      kilometraje: v.kilometraje,
      transmision: v.transmision,
      estado: v.estado,
      combustible: v.combustible,
      descripcion: v.descripcion,
      galeria: v.galeria,
      destacado: v.destacado,
      fechaPublicado: v.fechaPublicado,
      order: i,
      _status: 'published',
    })
  }

  // 5) hero (después de vehiculos): resolver vehiculoDestacado por slug
  const heroVeh = await payload.find({
    collection: 'vehiculos',
    where: { slug: { equals: hero.vehiculoDestacadoSlug } },
    limit: 1,
    overrideAccess: true,
  })
  const heroVehiculo = heroVeh.docs[0]
  if (!heroVehiculo) throw new Error(`Vehículo destacado no encontrado: ${hero.vehiculoDestacadoSlug}`)
  await payload.updateGlobal({
    slug: 'hero',
    overrideAccess: true,
    data: {
      badge: hero.badge,
      headline: hero.headline,
      subheadline: hero.subheadline,
      ctaPrimario: hero.ctaPrimario,
      ctaSecundario: hero.ctaSecundario,
      vehiculoDestacado: heroVehiculo.id,
      quickSearch: quickSearchLabels,
    },
  })

  // 6) features/steps/testimonials/faq/rangos
  for (const [i, f] of features.entries()) {
    await upsert(payload, 'features', 'codigo', f.id, {
      codigo: f.id,
      icono: f.icono,
      titulo: f.titulo,
      texto: f.texto,
      order: i,
      _status: 'published',
    })
  }

  for (const [i, s] of steps.items.entries()) {
    await upsert(payload, 'steps', 'numero', s.numero, {
      numero: s.numero,
      icono: s.icono,
      titulo: s.titulo,
      texto: s.texto,
      order: i,
    })
  }

  for (const [i, t] of testimonials.entries()) {
    await upsert(payload, 'testimonials', 'codigo', t.id, {
      codigo: t.id,
      nombre: t.nombre,
      ubicacion: t.ubicacion,
      texto: t.texto,
      avatarSeed: t.avatarSeed,
      rating: t.rating,
      order: i,
      _status: 'published',
    })
  }

  for (const [i, q] of faq.entries()) {
    await upsert(payload, 'faq', 'codigo', q.id, {
      codigo: q.id,
      pregunta: q.pregunta,
      respuesta: q.respuesta,
      order: i,
      _status: 'published',
    })
  }

  for (const [i, r] of quickSearchAnioRangos.entries()) {
    await upsert(payload, 'searchRangosAnio', 'value', r.value, {
      value: r.value,
      label: r.label,
      anioMin: r.anioMin ?? null,
      anioMax: r.anioMax ?? null,
      order: i,
    })
  }

  for (const [i, r] of quickSearchPrecioRangos.entries()) {
    await upsert(payload, 'searchRangosPrecio', 'value', r.value, {
      value: r.value,
      label: r.label,
      precioMin: r.precioMin ?? null,
      precioMax: r.precioMax ?? null,
      order: i,
    })
  }

  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
