import path from 'path'
import { fileURLToPath } from 'url'

import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { es } from '@payloadcms/translations/languages/es'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Leads } from './collections/Leads'
import { Vehiculos } from './collections/Vehiculos'
import { Marcas } from './collections/Marcas'
import { Features } from './collections/Features'
import { Steps } from './collections/Steps'
import { Testimonials } from './collections/Testimonials'
import { Faq } from './collections/Faq'
import { SearchRangosAnio } from './collections/SearchRangosAnio'
import { SearchRangosPrecio } from './collections/SearchRangosPrecio'
import { Site } from './collections/globals/Site'
import { Nav } from './collections/globals/Nav'
import { Announcement } from './collections/globals/Announcement'
import { Hero } from './collections/globals/Hero'
import { Legal } from './collections/globals/Legal'
import { TrustBar } from './collections/globals/TrustBar'
import { SectionHeadings } from './collections/globals/SectionHeadings'
import { FormCopy } from './collections/globals/FormCopy'
import { UiLabels } from './collections/globals/UiLabels'
import { ErrorPages } from './collections/globals/ErrorPages'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: 'users',
    meta: { titleSuffix: '— Vértice Automotores' },
  },
  collections: [Users, Media, Leads, Vehiculos, Marcas, Features, Steps, Testimonials, Faq, SearchRangosAnio, SearchRangosPrecio],
  globals: [Site, Nav, Announcement, Hero, Legal, TrustBar, SectionHeadings, FormCopy, UiLabels, ErrorPages],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
    // Dev: `push:true` sincroniza el esquema en caliente para iterar rápido.
    // Producción (Docker): `PAYLOAD_PUSH=false` → el esquema lo crean las migraciones
    // versionadas de `src/migrations/` vía `payload migrate` en el bootstrap (§7 CDD).
    push: process.env.PAYLOAD_PUSH !== 'false',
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
