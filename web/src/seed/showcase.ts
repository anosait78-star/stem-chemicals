import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { Payload } from 'payload'

import { seed } from '.'
import { articleContent, articles } from './articles'
import prototype from './prototype.json'

const locales = ['ar', 'en'] as const
/** Nobody had edited the seeded content before this date. Anything changed later belongs to the team. */
const UNTOUCHED_BEFORE = '2026-12-20'

/**
 * Fills the site so it can be judged as visitors will see it: temporary product pictures, the guides, and the
 * wheat and potato rates that now follow the guides' sources. Safe to run again: it never replaces a picture,
 * and never changes text that somebody edited.
 */
export async function showcase(payload: Payload) {
  const done: Record<string, number> = { ...(await seed(payload)) }
  const count = (what: string) => (done[what] = (done[what] ?? 0) + 1)
  const bySlug = async (collection: 'products' | 'crops' | 'deficiencies' | 'posts', slug: string) =>
    (await payload.find({ collection, where: { slug: { equals: slug } }, depth: 0, limit: 1, draft: true })).docs[0]
  const ids = async (slugs: string[]) => Promise.all(slugs.map(async (slug) => (await bySlug('products', slug)).id))
  const untouched = (doc: { updatedAt: string }) => doc.updatedAt < UNTOUCHED_BEFORE

  for (const p of prototype.PRODUCTS) {
    const file = fileURLToPath(new URL(`./images/${p.id}.webp`, import.meta.url))
    const product = await payload.find({ collection: 'products', where: { slug: { equals: p.id } }, depth: 0, limit: 1, draft: true })
    if (!product.docs[0] || product.docs[0].image || !existsSync(file)) continue
    const media = await payload.create({
      collection: 'media',
      locale: 'ar',
      filePath: file,
      data: { alt: `${p.name.ar}، تصميم مبدئي للعبوة` },
    })
    await payload.update({ collection: 'media', id: media.id, locale: 'en', data: { alt: `${p.name.en}, draft pack design` } })
    await payload.update({ collection: 'products', id: product.docs[0].id, data: { image: media.id } })
    count('pictures')
  }

  // Wheat and potato: one set of numbers on the crop page, the product page and in the guide
  for (const slug of ['wheat', 'potato']) {
    const program = prototype.CROPS.find((c) => c.id === slug)!.schedule as Record<string, { ar: string; en: string; p: string[] }>
    for (const locale of locales) {
      const crop = await payload.findByID({ collection: 'crops', id: (await bySlug('crops', slug)).id, locale, depth: 0 })
      if (locale === 'ar' && !untouched(crop)) break
      const schedule = await Promise.all(
        crop.schedule!.map(async (row) => ({
          ...row,
          instructions: program[row.stage][locale],
          products: await ids(program[row.stage].p),
        })),
      )
      await payload.update({ collection: 'crops', id: crop.id, locale, data: { schedule } })
      if (locale === 'en') count('crop programs')
    }
  }
  for (const [slug, old] of [
    ['urea-46', '75 – 100'],
    ['ssp-15', '150 كجم للفدان. البطاطس: 300'],
  ]) {
    const { id } = await bySlug('products', slug)
    const usage = prototype.PRODUCTS.find((p) => p.id === slug)!.usage
    const arabic = await payload.findByID({ collection: 'products', id, locale: 'ar', depth: 0 })
    if (!arabic.usage?.[1]?.text.includes(old)) continue
    for (const locale of locales) {
      const product = await payload.findByID({ collection: 'products', id, locale, depth: 0 })
      const rows = product.usage!.map((row, i) => (i === 1 ? { ...row, text: usage[locale][1] } : row))
      await payload.update({ collection: 'products', id, locale, data: { usage: rows } })
    }
    count('product rates')
  }

  for (const [slug, product] of [
    ['magnesium', 'magnesium-sulfate'],
    ['calcium', 'calcium-nitrate'],
  ]) {
    const page = (await payload.find({ collection: 'deficiencies', where: { slug: { equals: slug } }, depth: 0, limit: 1 })).docs[0]
    const [id] = await ids([product])
    const linked = (page.products ?? []) as number[]
    if (linked.includes(id)) continue
    await payload.update({ collection: 'deficiencies', id: page.id, data: { products: [...linked, id] } })
    count('treatments')
  }

  // The admin asked for the guides to be on the site. Each one keeps its list of points for the agronomist.
  for (const [i, { slug, reviewNotes }] of articles.entries()) {
    const { docs } = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, depth: 0, limit: 1, draft: true })
    const post = docs[0]
    // Once published, or taken down again by the team, a guide is left alone
    const { totalDocs: wasPublished } = await payload.countVersions({
      collection: 'posts',
      where: { and: [{ parent: { equals: post.id } }, { 'version._status': { equals: 'published' } }] },
    })
    if (post._status === 'published' || wasPublished) continue
    if (untouched(post)) {
      await payload.update({
        collection: 'posts',
        id: post.id,
        locale: 'en',
        draft: true,
        data: { content: await articleContent(payload, slug, 'en') },
      })
      await payload.update({
        collection: 'posts',
        id: post.id,
        locale: 'ar',
        draft: true,
        data: { reviewNotes, content: await articleContent(payload, slug, 'ar') },
      })
    }
    await payload.update({
      collection: 'posts',
      id: post.id,
      locale: 'ar',
      data: { _status: 'published', publishedAt: new Date(Date.now() - i * 60_000).toISOString() },
    })
    count('guides published')
  }
  return done
}
