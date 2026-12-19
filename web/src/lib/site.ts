import config from '@payload-config'
import { setRequestLocale } from 'next-intl/server'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n/routing'
import { routing } from '@/i18n/routing'
import type { Media, Product } from '@/payload-types'

import type { ElementKey } from './elements'

/**
 * Everything the website reads. `overrideAccess: false` with no user means a visitor:
 * drafts and hidden distributors can never reach a page.
 */
const client = cache(() => getPayload({ config }))
const visitor = { overrideAccess: false, pagination: false } as const

export async function pageLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params
  setRequestLocale(locale)
  return locale as Locale
}

export const getSettings = cache(async (locale: Locale) =>
  (await client()).findGlobal({ slug: 'site-settings', locale, depth: 1, overrideAccess: false }),
)

export const getProducts = cache(
  async (locale: Locale) => (await (await client()).find({ collection: 'products', locale, depth: 1, ...visitor })).docs,
)

export const getCrops = cache(
  async (locale: Locale) => (await (await client()).find({ collection: 'crops', locale, depth: 0, ...visitor })).docs,
)

export const getDeficiencies = cache(
  async (locale: Locale) =>
    (await (await client()).find({ collection: 'deficiencies', locale, depth: 1, ...visitor })).docs,
)

export const getPosts = cache(
  async (locale: Locale) => (await (await client()).find({ collection: 'posts', locale, depth: 1, ...visitor })).docs,
)

export const getCertificates = cache(
  async (locale: Locale) =>
    (await (await client()).find({ collection: 'certificates', locale, depth: 1, ...visitor })).docs,
)

export const getDistributors = cache(
  async (locale: Locale) =>
    (await (await client()).find({ collection: 'distributors', locale, depth: 0, sort: 'name', ...visitor })).docs,
)

const bySlug = (slug: string): { where: Where; limit: number } => ({ where: { slug: { equals: slug } }, limit: 1 })

export const getProduct = cache(
  async (slug: string, locale: Locale) =>
    (await (await client()).find({ collection: 'products', locale, depth: 1, ...visitor, ...bySlug(slug) })).docs[0],
)

export const getCrop = cache(
  async (slug: string, locale: Locale) =>
    (await (await client()).find({ collection: 'crops', locale, depth: 2, ...visitor, ...bySlug(slug) })).docs[0],
)

export const getDeficiency = cache(
  async (slug: string, locale: Locale) =>
    (await (await client()).find({ collection: 'deficiencies', locale, depth: 1, ...visitor, ...bySlug(slug) })).docs[0],
)

export const getCropsWithDeficiency = cache(
  async (id: number, locale: Locale) =>
    (
      await (
        await client()
      ).find({ collection: 'crops', locale, depth: 0, where: { deficiencies: { contains: id } }, ...visitor })
    ).docs,
)

export const getPost = cache(
  async (slug: string, locale: Locale) =>
    (await (await client()).find({ collection: 'posts', locale, depth: 1, ...visitor, ...bySlug(slug) })).docs[0],
)

/** The server image is built before any database exists. Its pages are made on their first visit instead. */
export const buildWithoutDatabase = process.env.BUILD_WITHOUT_DATABASE === 'true'

/** Pages to build ahead of time. New ones are built on their first visit. */
export async function publishedSlugs(collection: 'products' | 'crops' | 'deficiencies' | 'posts') {
  if (buildWithoutDatabase) return []
  const { docs } = await (await client()).find({ collection, depth: 0, select: { slug: true }, ...visitor })
  return docs.map(({ slug }) => ({ slug }))
}

/** Keeps linked documents that were loaded, and drops ids of ones the visitor may not see */
export const loaded = <T extends object>(items: (number | T | null)[] | null | undefined): T[] =>
  (items ?? []).filter((item): item is T => typeof item === 'object' && item !== null)

export const isLoaded = <T extends object>(item: number | T | null | undefined): item is T =>
  typeof item === 'object' && item !== null

export type ProductSummary = {
  slug: string
  name: string
  grade: string
  color: string
  description: string
  form: Product['form']
  methods: string[]
  stages: string[]
  elementGroups: string[]
  crops: string[]
  nutrients: { element: ElementKey; percent: number }[]
  image: Photo | null
}

export type Photo = { url: string; alt: string }

export function photo(media: number | Media | null | undefined, size: 'card' | 'large' = 'card'): Photo | null {
  if (!isLoaded(media)) return null
  const url = media.sizes?.[size]?.url || media.url
  return url ? { url, alt: media.alt } : null
}

/** The part of a product that cards and the finder need */
export const summarize = (product: Product): ProductSummary => ({
  slug: product.slug,
  name: product.name,
  grade: product.grade,
  color: product.color,
  description: product.description,
  form: product.form,
  methods: product.methods,
  stages: product.stages,
  elementGroups: product.elementGroups,
  crops: loaded(product.crops).map((crop) => crop.slug),
  nutrients: product.nutrients.map(({ element, percent }) => ({ element, percent })),
  image: photo(product.image),
})

export const locales = routing.locales
