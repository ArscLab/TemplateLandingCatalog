import path from 'path'
import { fileURLToPath } from 'url'

import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { es } from '@payloadcms/translations/languages/es'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Vehiculos } from './collections/Vehiculos'
import { Marcas } from './collections/Marcas'
import { SearchRangosAnio } from './collections/SearchRangosAnio'
import { SearchRangosPrecio } from './collections/SearchRangosPrecio'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: 'users',
    meta: { titleSuffix: '— Vértice Automotores' },
  },
  collections: [Users, Media, Vehiculos, Marcas, SearchRangosAnio, SearchRangosPrecio],
  globals: [],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
    push: true,
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
