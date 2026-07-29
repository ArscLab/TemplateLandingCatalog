/**
 * Verificación del paso 035 — matriz de permisos + CSV de leads.
 * Se ejecuta con la Local API simulando `req.user` (overrideAccess: false).
 * Efímero: crea y borra un usuario editor y docs de prueba.
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { leadsToCsv } from '../src/lib/leadsCsv'
import type { Lead } from '../src/payload-types'

async function expectThrow(label: string, fn: () => Promise<unknown>) {
  try {
    await fn()
    console.error(`❌ FALLO: se esperaba bloqueo pero pasó → ${label}`)
    return false
  } catch {
    console.log(`✅ bloqueado (correcto) → ${label}`)
    return true
  }
}

async function expectOk(label: string, fn: () => Promise<unknown>) {
  try {
    await fn()
    console.log(`✅ permitido (correcto) → ${label}`)
    return true
  } catch (e) {
    console.error(`❌ FALLO: se esperaba permitir → ${label}: ${(e as Error).message}`)
    return false
  }
}

async function main() {
  const payload = await getPayload({ config })
  let ok = true

  const admin = (
    await payload.find({ collection: 'users', where: { role: { equals: 'admin' } }, limit: 1 })
  ).docs[0]
  if (!admin) throw new Error('no hay usuario admin sembrado')

  // Crea usuario editor efímero (como admin).
  const editor = await payload.create({
    collection: 'users',
    overrideAccess: true,
    data: {
      email: `editor-verify-${Date.now()}@example.com`,
      password: 'Editor12345!',
      name: 'Editor Verify',
      role: 'editor',
    },
  })

  // Docs de prueba.
  const marca = (await payload.find({ collection: 'marcas', limit: 1 })).docs[0]
  if (!marca) throw new Error('se necesita una marca sembrada')
  const vehiculo = await payload.create({
    collection: 'vehiculos',
    overrideAccess: true,
    data: {
      codigo: `verify-${Date.now()}`,
      slug: `verify-${Date.now()}`,
      marca: marca.id,
      modelo: 'VerifyModel',
      anio: 2024,
      precio: 10000,
      kilometraje: 1000,
      transmision: 'manual',
      estado: 'disponible',
      combustible: 'nafta',
      descripcion: 'verify',
      galeria: [{ seed: 's', carroceria: 'sedan', color: '#1F6FEB', alt: 'a' }],
      destacado: false,
      fechaPublicado: new Date().toISOString(),
    },
  })
  const lead = await payload.create({
    collection: 'leads',
    overrideAccess: true,
    data: {
      formType: 'contacto',
      nombre: 'Verify Lead',
      telefono: '1234567890',
      privacidad: true,
      status: 'nuevo',
    },
  })

  const asEditor = { user: { ...editor, collection: 'users' }, overrideAccess: false } as const
  const asAdmin = { user: { ...admin, collection: 'users' }, overrideAccess: false } as const

  // Editor NO puede borrar vehiculos / leads / media.
  ok = (await expectThrow('editor borra vehiculo', () =>
    payload.delete({ collection: 'vehiculos', id: vehiculo.id, ...asEditor }),
  )) && ok
  ok = (await expectThrow('editor borra lead', () =>
    payload.delete({ collection: 'leads', id: lead.id, ...asEditor }),
  )) && ok

  // Editor SÍ puede crear/editar contenido y editar/leer leads.
  ok = (await expectOk('editor edita vehiculo', () =>
    payload.update({ collection: 'vehiculos', id: vehiculo.id, data: { precio: 11000 }, ...asEditor }),
  )) && ok
  ok = (await expectOk('editor edita lead', () =>
    payload.update({ collection: 'leads', id: lead.id, data: { status: 'contactado' }, ...asEditor }),
  )) && ok
  ok = (await expectOk('editor lee leads (export)', () =>
    payload.find({ collection: 'leads', limit: 1, ...asEditor }),
  )) && ok

  // Editor solo edita su propio perfil.
  ok = (await expectThrow('editor edita perfil de otro (admin)', () =>
    payload.update({ collection: 'users', id: admin.id, data: { name: 'hack' }, ...asEditor }),
  )) && ok
  ok = (await expectOk('editor edita su propio perfil', () =>
    payload.update({ collection: 'users', id: editor.id, data: { name: 'Editor Renombrado' }, ...asEditor }),
  )) && ok
  ok = (await expectThrow('editor crea usuario', () =>
    payload.create({
      collection: 'users',
      data: { email: `x${Date.now()}@e.com`, password: 'Xx12345678!', name: 'x', role: 'editor' },
      ...asEditor,
    }),
  )) && ok

  // Admin puede borrar todo.
  ok = (await expectOk('admin borra lead', () =>
    payload.delete({ collection: 'leads', id: lead.id, ...asAdmin }),
  )) && ok
  ok = (await expectOk('admin borra vehiculo', () =>
    payload.delete({ collection: 'vehiculos', id: vehiculo.id, ...asAdmin }),
  )) && ok

  // CSV: escaping de comas/comillas/saltos.
  const sample: Lead[] = [
    {
      id: 1,
      formType: 'contacto',
      nombre: 'Ana, "La Jefa"',
      telefono: '555',
      email: 'a@b.com',
      mensaje: 'Línea 1\nLínea 2',
      privacidad: true,
      status: 'nuevo',
      createdAt: '2026-07-29T00:00:00.000Z',
      updatedAt: '2026-07-29T00:00:00.000Z',
    } as Lead,
  ]
  const csv = leadsToCsv(sample)
  const csvOk =
    csv.includes('"Ana, ""La Jefa"""') &&
    csv.includes('"Línea 1\nLínea 2"') &&
    csv.startsWith('formType,nombre,telefono,email,mensaje,marcaAuto,modeloAuto,anioAuto,kmAuto,status,createdAt')
  console.log(csvOk ? '✅ CSV escaping correcto' : `❌ CSV escaping incorrecto:\n${csv}`)
  ok = ok && csvOk

  // Limpieza del editor efímero.
  await payload.delete({ collection: 'users', id: editor.id, overrideAccess: true })

  console.log(ok ? '\n🟢 TODAS LAS VERIFICACIONES OK' : '\n🔴 HAY FALLOS')
  process.exit(ok ? 0 : 1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
