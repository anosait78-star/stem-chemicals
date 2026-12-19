import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/brand/**' }, { pathname: '/map-egypt.webp' }],
  },
  // Files in public/ keep their names, so they are cached for a day and refreshed in the background
  headers: async () => [
    {
      source: '/:file(icons.svg|icon.svg|hero-field.svg|hero-field-mobile.webp|og-ar.jpg|og-en.jpg|map-egypt.webp|brand/.*)',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
    },
  ],
  turbopack: {
    root: dirname,
  },
}

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })
