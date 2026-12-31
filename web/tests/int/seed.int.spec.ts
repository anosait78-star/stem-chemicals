import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { beforeAll, expect, it } from 'vitest'

import config from '@/payload.config'
import { seed } from '@/seed'
import { keepGradeOrder } from '@/seed/articles'

import { clear } from '../helpers/clear'

let payload: Payload
let first: Record<string, number>

beforeAll(async () => {
  payload = await getPayload({ config })
  await clear(payload, ['products', 'crops', 'deficiencies', 'distributors', 'posts', 'certificates'])
  first = await seed(payload)
})

it('adds everything from the prototype', () => {
  expect(first).toMatchObject({ products: 16, crops: 9, deficiencies: 8, distributors: 15, posts: 10, certificates: 3 })
})

it('keeps both languages, including inside lists', async () => {
  const read = async (locale: 'ar' | 'en') => {
    const { docs } = await payload.find({
      collection: 'crops',
      where: { slug: { equals: 'wheat' } },
      locale,
      fallbackLocale: false,
      depth: 0,
    })
    return docs[0]
  }
  const [ar, en] = [await read('ar'), await read('en')]
  expect([ar.name, en.name]).toEqual(['القمح', 'Wheat'])
  expect(ar.schedule).toHaveLength(4)
  expect(en.schedule?.map((s) => s.id)).toEqual(ar.schedule?.map((s) => s.id))
  expect(ar.schedule?.[0].instructions).toContain('سوبر فوسفات')
  expect(en.schedule?.[0].instructions).toContain('superphosphate')
})

it('links products and crops both ways, and publishes them', async () => {
  const { docs } = await payload.find({
    collection: 'products',
    where: { slug: { equals: 'urea-46' } },
    depth: 1,
    overrideAccess: false,
  })
  expect(docs[0].crops?.map((c) => (typeof c === 'object' ? c.slug : c))).toContain('wheat')
})

it('adds the guides as drafts that visitors cannot see, with working links', async () => {
  const where = { kind: { equals: 'article' } } as const
  expect((await payload.count({ collection: 'posts', where, overrideAccess: false })).totalDocs).toBe(0)

  for (const locale of ['ar', 'en'] as const) {
    const { docs } = await payload.find({ collection: 'posts', where, draft: true, locale, fallbackLocale: false, depth: 0 })
    expect(docs).toHaveLength(10)
    for (const post of docs) {
      expect(post._status).toBe('draft')
      expect(post.reviewNotes).toBeTruthy()
      const json = JSON.stringify(post.content)
      expect(json).toContain('"type":"heading"')
      expect(json, post.slug).not.toMatch(/\]\(|\*\*/)
      const links = [...json.matchAll(/"url":"([^"]+)"/g)].map((m) => m[1])
      expect(links.length, post.slug).toBeGreaterThan(3)
      for (const link of links) {
        const [, language, section, slug] = link.split('/')
        expect(language).toBe(locale)
        if (!slug) continue
        const { totalDocs } = await payload.count({
          collection: (section === 'news' ? 'posts' : section) as 'products' | 'crops' | 'deficiencies' | 'posts',
          where: { slug: { equals: slug } },
          // Guides link to each other, and they are all still drafts here
          overrideAccess: section === 'news',
        })
        expect(totalDocs, link).toBe(1)
      }
    }
  }
})

it('never shows review notes to visitors, even on a published guide', async () => {
  const { docs } = await payload.find({ collection: 'posts', where: { slug: { equals: 'wheat-fertilization' } }, draft: true })
  const { id } = docs[0]
  await payload.update({ collection: 'posts', id, data: { _status: 'published' } })
  const seen = await payload.findByID({ collection: 'posts', id, overrideAccess: false })
  expect(seen.title).toBeTruthy()
  expect(seen.reviewNotes).toBeUndefined()
  await payload.update({ collection: 'posts', id, data: { _status: 'draft' } })
})

it('adds nothing and overwrites nothing the second time', async () => {
  const { docs } = await payload.find({ collection: 'products', where: { slug: { equals: 'urea-46' } } })
  await payload.update({ collection: 'products', id: docs[0].id, data: { grade: 'edited' } })
  expect(await seed(payload)).toEqual({})
  expect((await payload.findByID({ collection: 'products', id: docs[0].id })).grade).toBe('edited')
})

it('keeps fertilizer grades in order inside Arabic text', () => {
  expect(keepGradeOrder('زي NPK 20-20-20 أو 46-0-0')).toBe('زي \u2066NPK 20-20-20\u2069 أو \u206646-0-0\u2069')
  expect(keepGradeOrder('بعد 20-25 يوم')).toBe('بعد 20-25 يوم')
})
