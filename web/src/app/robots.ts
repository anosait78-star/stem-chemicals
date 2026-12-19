import type { MetadataRoute } from 'next'

import { absolute, indexable } from '@/lib/siteUrl'

export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    // Uploaded photos and leaflets live under /api/media and should be found
    rules: { userAgent: '*', allow: ['/', '/api/media/'], disallow: ['/admin', '/api/'] },
    sitemap: absolute('/sitemap.xml'),
  }
}
