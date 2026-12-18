import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { beforeAll, expect, it } from 'vitest'

import config from '@/payload.config'
import { seed } from '@/seed'

let payload: Payload
let first: Record<string, number>

beforeAll(async () => {
  payload = await getPayload({ config })
  for (const collection of ['products', 'crops', 'deficiencies', 'distributors', 'posts', 'certificates'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  first = await seed(payload)
})

it('adds everything from the prototype', () => {
  expect(first).toMatchObject({ products: 12, crops: 9, deficiencies: 8, distributors: 15, posts: 3, certificates: 3 })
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

it('adds nothing and overwrites nothing the second time', async () => {
  const { docs } = await payload.find({ collection: 'products', where: { slug: { equals: 'urea-46' } } })
  await payload.update({ collection: 'products', id: docs[0].id, data: { grade: 'edited' } })
  expect(await seed(payload)).toEqual({})
  expect((await payload.findByID({ collection: 'products', id: docs[0].id })).grade).toBe('edited')
})
