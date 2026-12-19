import type { MetadataRoute } from 'next'

import { routing } from '@/i18n/routing'
import { languageLinks } from '@/lib/seo'
import { getCrops, getDeficiencies, getDistributors, getPosts, getProducts } from '@/lib/site'
import { absolute } from '@/lib/siteUrl'

/** Read from the database on each visit, so it is never out of date and the build needs no database */
export const dynamic = 'force-dynamic'

type Entry = { path: string; updated?: string }

const newest = (dates: string[]) => dates.sort().at(-1)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, crops, deficiencies, posts, distributors] = await Promise.all([
    getProducts('ar'),
    getCrops('ar'),
    getDeficiencies('ar'),
    getPosts('ar'),
    getDistributors('ar'),
  ])
  const list = (base: string, docs: { slug: string; updatedAt: string }[]): Entry[] => [
    { path: base, updated: newest(docs.map((d) => d.updatedAt)) },
    ...docs.map((d) => ({ path: `${base}/${d.slug}`, updated: d.updatedAt })),
  ]
  const located = distributors.filter((d) => d.location?.lat && d.location.lng)

  const entries: Entry[] = [
    { path: '' },
    { path: '/about' },
    ...list('/products', products),
    ...list('/crops', crops),
    ...list('/deficiencies', deficiencies),
    ...list('/news', posts),
    ...list(
      '/distributors',
      [...new Set(located.map((d) => d.governorate))].map((governorate) => ({
        slug: governorate,
        updatedAt: newest(located.filter((d) => d.governorate === governorate).map((d) => d.updatedAt))!,
      })),
    ),
    { path: '/become-a-distributor' },
    { path: '/quality' },
    { path: '/contact' },
    { path: '/privacy' },
  ]

  return entries.flatMap(({ path, updated }) =>
    routing.locales.map((locale) => ({
      url: absolute(`/${locale}${path}`),
      lastModified: updated,
      alternates: { languages: languageLinks(path) },
    })),
  )
}
