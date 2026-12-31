import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import type { Payload } from 'payload'

import { seed } from '.'
import { articleContent, articles } from './articles'
import prototype from './prototype.json'

const locales = ['ar', 'en'] as const
/** Nobody had edited the seeded content before this date. Anything changed later belongs to the team. */
const UNTOUCHED_BEFORE = '2026-12-20'

/** What each guide's picture shows, for screen readers and image search */
const articlePictures: Record<string, { ar: string; en: string }> = {
  'wheat-fertilization': { ar: 'مزارع بينثر السماد بإيده في غيط قمح أخضر', en: 'A farmer spreading fertilizer by hand in a green wheat field' },
  'potato-fertilization': { ar: 'درنات بطاطس سليمة طالعة من الأرض مع جذورها', en: 'Healthy potatoes being lifted from the soil with their roots' },
  'citrus-yellow-leaves': { ar: 'أوراق برتقال صفرا وعروقها خضرا جنب ورقة سليمة', en: 'Yellow orange tree leaves with green veins beside a healthy leaf' },
  'corn-zinc-deficiency': { ar: 'نبات ذرة صغير على أوراقه خطوط صفرا فاتحة', en: 'A young corn plant with pale yellow stripes on its leaves' },
  'how-to-read-fertilizer-bag': { ar: 'مهندس زراعي ومزارع جنب شكاير سماد في مخزن', en: 'An agricultural engineer and a farmer beside fertilizer bags in a store' },
  'tomato-blossom-end-rot': { ar: 'ثمرة طماطم عليها بقعة بني غامق في طرفها، جنب ثمار سليمة', en: 'A tomato with a dark brown patch on its end beside healthy fruit' },
  'mixing-fertilizers-drip': { ar: 'برطمان مية صافية جنب برطمان معكّر فيه راسب أبيض', en: 'A jar of clear water beside a cloudy jar with white sediment' },
  'soil-sample-guide': { ar: 'مهندس بياخد عينة تربة بالبريمة من أرض محروثة', en: 'An engineer taking a soil sample from a plowed field with an auger' },
  'saline-soil-fertilization': { ar: 'قشرة ملح بيضا على أرض مشققة وبعدها زرع أخضر سليم', en: 'White salt crust on cracked soil with healthy green rows behind it' },
  'fertilizer-storage': { ar: 'مخزن سماد نضيف والشكاير مرصوصة على طبالي خشب', en: 'A clean fertilizer store with bags stacked on wooden pallets' },
}

/**
 * Fills the site so it can be judged as visitors will see it: temporary product pictures, the guides with their pictures, and the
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

  // The prototype's news was invented. The team's own news is never marked as demo.
  const { docs: invented } = await payload.delete({
    collection: 'posts',
    where: { and: [{ kind: { equals: 'news' } }, { demo: { equals: true } }] },
  })
  if (invented.length) done['invented news removed'] = invented.length

  // The factory is in Assiut, not where the prototype put it. The map stays hidden until its exact place is set.
  for (const locale of locales) {
    const { address, about } = await payload.findGlobal({ slug: 'site-settings', locale, depth: 0 })
    if (!/العاشر من رمضان|10th of Ramadan/.test(address)) continue
    const { CONFIG, ABOUT } = prototype
    const story = about?.story?.map((row) =>
      /العاشر من رمضان|10th of Ramadan/.test(row.text) ? { ...row, text: ABOUT.story_p1[locale] } : row,
    )
    await payload.updateGlobal({
      slug: 'site-settings',
      locale,
      data: { address: CONFIG.address[locale], location: { lat: null, lng: null }, about: { ...about, story } },
    })
    count('address')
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

  for (const [slug, alt] of Object.entries(articlePictures)) {
    const post = await bySlug('posts', slug)
    if (!post || post._status !== 'published' || ('image' in post && post.image)) continue
    const filePath = fileURLToPath(new URL(`./images/articles/${slug}.webp`, import.meta.url))
    const media = await payload.create({ collection: 'media', locale: 'ar', filePath, data: { alt: alt.ar } })
    await payload.update({ collection: 'media', id: media.id, locale: 'en', data: { alt: alt.en } })
    await payload.update({ collection: 'posts', id: post.id, data: { image: media.id } })
    count('guide pictures')
  }
  return done
}
