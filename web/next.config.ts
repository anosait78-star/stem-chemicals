import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/** Sent with every page, file and API answer */
const securityHeaders = [
  // Files are what their type says, so an upload can never run as a page
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Other sites cannot put ours in a frame and trick people into clicking
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=()' },
]

const nextConfig: NextConfig = {
  // A folder with only what the server needs. Set by deploy/Dockerfile.
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  outputFileTracingRoot: dirname,
  poweredByHeader: false,
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/brand/**' }, { pathname: '/map-egypt.webp' }],
  },
  // Files in public/ keep their names, so they are cached for a day and refreshed in the background.
  // After changing one, raise the ?v= number where it is used, so returning visitors see it at once.
  headers: async () => [
    { source: '/:path*', headers: securityHeaders },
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
