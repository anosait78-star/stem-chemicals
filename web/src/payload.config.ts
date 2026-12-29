import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { staffOnlyApi, staffOnlyGlobalApi } from './access'
import { Applications } from './collections/Applications'
import { Certificates } from './collections/Certificates'
import { Crops } from './collections/Crops'
import { Deficiencies } from './collections/Deficiencies'
import { Distributors } from './collections/Distributors'
import { Documents } from './collections/Documents'
import { Media } from './collections/Media'
import { Messages } from './collections/Messages'
import { Posts } from './collections/Posts'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { siteURL } from './lib/siteUrl'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const env = (name: string) => {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example`)
  return value
}

/** Collections with a public page, and where that page lives */
const sitePaths: Record<string, string> = {
  products: 'products',
  crops: 'crops',
  deficiencies: 'deficiencies',
  posts: 'news',
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | STEM Chemicals', icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg?v=3' }] },
    components: {
      Nav: '/components/admin/Nav#Nav',
      actions: ['/components/admin/Spotlight#Spotlight'],
      beforeLogin: ['/components/admin/Brand#LoginIntro'],
      graphics: { Logo: '/components/admin/Brand#Logo', Icon: '/components/admin/Brand#Mark' },
      views: { dashboard: { Component: '/components/admin/Dashboard#Dashboard' } },
    },
  },
  collections: [
    Products,
    Crops,
    Deficiencies,
    Posts,
    Certificates,
    Applications,
    Messages,
    Distributors,
    Documents,
    Media,
    Users,
    // The API tab is for programmers, not for the people who run the site
  ].map((collection) => ({
    ...collection,
    admin: { ...collection.admin, hideAPIURL: true },
    hooks: { ...collection.hooks, beforeOperation: [staffOnlyApi, ...(collection.hooks?.beforeOperation ?? [])] },
  })),
  globals: [
    {
      ...SiteSettings,
      admin: { ...SiteSettings.admin, hideAPIURL: true },
      hooks: { ...SiteSettings.hooks, beforeOperation: [staffOnlyGlobalApi, ...(SiteSettings.hooks?.beforeOperation ?? [])] },
    },
  ],
  // Products, crops and deficiencies point at each other, so every extra level multiplies the work.
  // Two is the most any page uses. Without this, one request can take the site down.
  maxDepth: 2,
  graphQL: { disable: true },
  // A signed-in session only counts for requests that come from the site itself
  csrf: [siteURL],
  db: postgresAdapter({
    pool: { connectionString: env('DATABASE_URL') },
    migrationDir: path.resolve(dirname, 'migrations'),
    // The live server updates its tables when it starts. Locally `pnpm dev` does that instead.
    prodMigrations: process.env.RUN_MIGRATIONS === 'true' ? migrations : undefined,
  }),
  editor: lexicalEditor(),
  email: nodemailerAdapter({
    defaultFromAddress: env('EMAIL_FROM_ADDRESS'),
    defaultFromName: process.env.EMAIL_FROM_NAME || 'STEM Chemicals',
    skipVerify: true,
    transportOptions: {
      host: env('SMTP_HOST'),
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === '465',
      ...(process.env.SMTP_USER
        ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }
        : {}),
    },
  }),
  // Language of the admin panel itself
  i18n: {
    supportedLanguages: { ar, en },
    fallbackLanguage: 'ar',
    // Payload's own wording has a spelling mistake here
    translations: { ar: { general: { createNew: 'إضافة جديد' } } },
  },
  // Languages of the content
  localization: {
    locales: [
      { code: 'ar', label: 'العربية', rtl: true },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'ar',
    fallback: true,
  },
  plugins: [
    seoPlugin({
      collections: Object.keys(sitePaths),
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.name || doc?.title || ''} | STEM Chemicals`,
      generateDescription: ({ doc }) =>
        doc?.description || doc?.intro || doc?.symptoms || doc?.excerpt || '',
      generateURL: ({ doc, collectionConfig, locale }) =>
        `${siteURL}/${locale || 'ar'}/${sitePaths[collectionConfig?.slug || ''] || ''}/${doc?.slug || ''}`,
    }),
  ],
  // Largest upload, for leaflets. Applicant documents have their own 5 MB limit.
  upload: { limits: { fileSize: 20 * 1024 * 1024 } },
  secret: env('PAYLOAD_SECRET'),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
