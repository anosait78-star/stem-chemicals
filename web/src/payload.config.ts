import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Media } from './collections/Media'
import { Users } from './collections/Users'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const env = (name: string) => {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example`)
  return value
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | STEM Chemicals' },
  },
  collections: [Users, Media],
  db: postgresAdapter({ pool: { connectionString: env('DATABASE_URL') } }),
  editor: lexicalEditor(),
  email: nodemailerAdapter({
    defaultFromAddress: env('EMAIL_FROM_ADDRESS'),
    defaultFromName: process.env.EMAIL_FROM_NAME || 'STEM Chemicals',
    skipVerify: true,
    transportOptions: {
      host: env('SMTP_HOST'),
      port: Number(process.env.SMTP_PORT || 587),
      ...(process.env.SMTP_USER
        ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }
        : {}),
    },
  }),
  // Language of the admin panel itself
  i18n: { supportedLanguages: { ar, en }, fallbackLanguage: 'ar' },
  // Languages of the content
  localization: {
    locales: [
      { code: 'ar', label: 'العربية', rtl: true },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'ar',
    fallback: true,
  },
  secret: env('PAYLOAD_SECRET'),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
