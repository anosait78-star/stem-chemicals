import type { CollectionSlug, Payload, Where } from 'payload'

import type { Locale } from '@/i18n/routing'

import { articleContent, articles, keepGradeOrder } from './articles'
import prototype from './prototype.json'

type Text = { ar: string; en: string }
type Json = Record<string, unknown>

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Replaces every { ar, en } in a value with the text of one language */
function inLocale(value: unknown, locale: Locale): unknown {
  if (Array.isArray(value)) return value.map((item) => inLocale(item, locale))
  if (!isObject(value)) return value
  if ('ar' in value && 'en' in value) return value[locale]
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, inLocale(v, locale)]))
}

/** Copies row ids from the saved document, so the second language updates the same rows */
function withRowIds(value: unknown, saved: unknown): unknown {
  if (Array.isArray(value)) {
    const rows = Array.isArray(saved) ? saved : []
    return value.map((item, i) =>
      isObject(item) ? { ...(withRowIds(item, rows[i]) as Json), id: (rows[i] as Json)?.id } : item,
    )
  }
  if (!isObject(value)) return value
  const from = isObject(saved) ? saved : {}
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withRowIds(v, from[k])]))
}

const lines = ({ ar, en }: { ar: string[]; en: string[] }) => ar.map((text, i) => ({ text: { ar: text, en: en[i] } }))

const richText = (text: string, direction: 'ltr' | 'rtl') => {
  const block = { direction, format: '', indent: 0, version: 1 }
  const leaf = { type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }
  return {
    root: { ...block, type: 'root', children: [{ ...block, type: 'paragraph', textFormat: 0, children: [leaf] }] },
  }
}

const deficiencyPages: Record<keyof typeof prototype.DEFICIENCY, { slug: string; title: Text }> = {
  N: { slug: 'nitrogen', title: { ar: 'نقص النيتروجين', en: 'Nitrogen deficiency' } },
  P: { slug: 'phosphorus', title: { ar: 'نقص الفوسفور', en: 'Phosphorus deficiency' } },
  K: { slug: 'potassium', title: { ar: 'نقص البوتاسيوم', en: 'Potassium deficiency' } },
  Zn: { slug: 'zinc', title: { ar: 'نقص الزنك', en: 'Zinc deficiency' } },
  Fe: { slug: 'iron', title: { ar: 'نقص الحديد', en: 'Iron deficiency' } },
  Ca: { slug: 'calcium', title: { ar: 'نقص الكالسيوم', en: 'Calcium deficiency' } },
  B: { slug: 'boron', title: { ar: 'نقص البورون', en: 'Boron deficiency' } },
  Mg: { slug: 'magnesium', title: { ar: 'نقص الماغنسيوم', en: 'Magnesium deficiency' } },
}

const newsSlugs = ['liquid-fertilizer-line', 'minya-wheat-workshop', 'iso-renewal']

/**
 * Loads the prototype content. Safe to run again: it only adds what is missing and never
 * changes a document that already exists. Prototype content is marked as demo data.
 */
export async function seed(payload: Payload) {
  const created: Record<string, number> = {}

  const add = async (collection: CollectionSlug, where: Where, data: Json) => {
    const existing = await payload.find({ collection, where, limit: 1, depth: 0, draft: true })
    if (existing.docs[0]) return { id: existing.docs[0].id, isNew: false }

    const full = { demo: true, ...data }
    const arabic = await payload.create({ collection, locale: 'ar', depth: 0, data: inLocale(full, 'ar') as never })
    await payload.update({
      collection,
      id: arabic.id,
      locale: 'en',
      depth: 0,
      data: withRowIds(inLocale(full, 'en'), arabic) as never,
    })
    created[collection] = (created[collection] ?? 0) + 1
    return { id: arabic.id, isNew: true }
  }

  const bySlug = (slug: string): Where => ({ slug: { equals: slug } })
  const published = { _status: 'published' }

  const products = new Map<string, { id: number | string; isNew: boolean }>()
  for (const [i, p] of prototype.PRODUCTS.entries()) {
    products.set(
      p.id,
      await add('products', bySlug(p.id), {
        ...published,
        slug: p.id,
        order: (i + 1) * 10,
        color: p.color,
        featured: p.featured,
        name: p.name,
        grade: p.grade,
        description: p.desc,
        nutrients: p.nutrients.map(([element, percent]) => ({ element, percent })),
        elementGroups: p.elements,
        form: p.form,
        methods: p.methods,
        stages: p.stages,
        packaging: p.packaging,
        usage: lines(p.usage),
        features: lines(p.features),
        storage: p.storage,
      }),
    )
  }
  const productIds = (slugs: string[]) => slugs.map((slug) => products.get(slug)!.id)

  const deficiencies = new Map<string, number | string>()
  for (const [i, [element, page]] of Object.entries(deficiencyPages).entries()) {
    // Products that contain the element, strongest first
    const share = (p: (typeof prototype.PRODUCTS)[number]) =>
      Number(p.nutrients.find(([name]) => name === element)?.[1] ?? 0)
    const treatment = prototype.PRODUCTS.filter((p) => share(p) >= 0.5).sort((a, b) => share(b) - share(a))

    const { id } = await add('deficiencies', bySlug(page.slug), {
      ...published,
      ...page,
      element,
      order: (i + 1) * 10,
      reviewed: false,
      symptoms: prototype.DEFICIENCY[element as keyof typeof prototype.DEFICIENCY],
      products: productIds(treatment.slice(0, 4).map((p) => p.id)),
    })
    deficiencies.set(element, id)
  }

  const crops = new Map<string, number | string>()
  for (const [i, c] of prototype.CROPS.entries()) {
    const stageNames: Record<string, Text | undefined> = c.stageNames ?? {}
    const { id } = await add('crops', bySlug(c.id), {
      ...published,
      slug: c.id,
      order: (i + 1) * 10,
      icon: c.icon,
      color: c.color,
      reviewed: false,
      name: c.name,
      season: c.season,
      intro: c.intro,
      needs: c.needs.map(([element, level]) => ({ element, level: String(level) })),
      schedule: Object.entries(c.schedule).map(([stage, { ar, en, p }]) => ({
        stage,
        title: stageNames[stage] ?? null,
        instructions: { ar, en },
        products: productIds(p),
      })),
      deficiencies: c.deficiency.map((element) => deficiencies.get(element)),
      products: productIds(c.products),
    })
    crops.set(c.id, id)
  }

  // Products and crops point at each other, so this side is filled in last
  for (const p of prototype.PRODUCTS) {
    const { id, isNew } = products.get(p.id)!
    if (!isNew) continue
    await payload.update({
      collection: 'products',
      id,
      depth: 0,
      data: { crops: p.crops.map((slug) => crops.get(slug)) } as never,
    })
  }

  for (const d of prototype.DISTRIBUTORS) {
    await add(
      'distributors',
      { phone: { equals: d.phone } },
      {
        visible: true,
        name: d.name,
        type: d.type,
        governorate: d.gov,
        city: d.city,
        address: d.address,
        phone: d.phone,
        location: { lat: d.lat, lng: d.lng },
      },
    )
  }

  for (const [i, n] of prototype.NEWS.entries()) {
    await add('posts', bySlug(newsSlugs[i]), {
      ...published,
      slug: newsSlugs[i],
      kind: 'news',
      publishedAt: new Date(n.date).toISOString(),
      title: n.title,
      excerpt: n.text,
      content: { ar: richText(n.text.ar, 'rtl'), en: richText(n.text.en, 'ltr') },
    })
  }

  // Never published from here: an agronomist reviews them, then an admin publishes
  for (const { slug, title, excerpt, reviewNotes, ...related } of articles) {
    await add('posts', bySlug(slug), {
      _status: 'draft',
      demo: false,
      slug,
      kind: 'article',
      title,
      excerpt: { ...excerpt, ar: keepGradeOrder(excerpt.ar) },
      reviewNotes,
      content: { ar: await articleContent(payload, slug, 'ar'), en: await articleContent(payload, slug, 'en') },
      products: productIds(related.products),
      crops: related.crops.map((crop) => crops.get(crop)),
    })
  }

  for (const [i, c] of prototype.CERTS.entries()) {
    const code = `ISO ${c.num}`
    await add(
      'certificates',
      { code: { equals: code } },
      { code, order: (i + 1) * 10, edition: `${code}:${c.year}`, title: c.title, description: c.text, benefit: c.you },
    )
  }

  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  if (!current.email) {
    const { CONFIG, ABOUT, PRODUCTION_LINES } = prototype
    const settings = {
      phone: CONFIG.phone,
      hotline: CONFIG.hotline,
      whatsapp: CONFIG.whatsapp,
      email: CONFIG.email,
      address: CONFIG.address,
      hours: CONFIG.hours,
      location: CONFIG.factory,
      stats: {
        founded: CONFIG.founded,
        years: CONFIG.stats.years,
        capacity: CONFIG.stats.capacity,
        governorates: CONFIG.stats.governorates,
      },
      about: {
        storyTitle: ABOUT.story_title,
        story: [{ text: ABOUT.story_p1 }, { text: ABOUT.story_p2 }],
        timeline: [ABOUT.tl1, ABOUT.tl2, ABOUT.tl3, ABOUT.tl4].map((text, i) => ({
          year: CONFIG.founded + [0, 7, 14, 22][i],
          text,
        })),
        vision: ABOUT.vision_t,
        mission: ABOUT.mission_t,
        chairman: { name: ABOUT.chair_name, title: ABOUT.chair_role, message: ABOUT.chair_q },
        productionLines: PRODUCTION_LINES.map(({ name, text, cap, icon }) => ({ name, text, capacity: cap, icon })),
      },
    }
    const arabic = await payload.updateGlobal({
      slug: 'site-settings',
      locale: 'ar',
      depth: 0,
      data: inLocale(settings, 'ar') as never,
    })
    await payload.updateGlobal({
      slug: 'site-settings',
      locale: 'en',
      depth: 0,
      data: withRowIds(inLocale(settings, 'en'), arabic) as never,
    })
    created['site-settings'] = 1
  }

  return created
}
