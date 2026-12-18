import type { Payload } from 'payload'
import { getPayload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { Crop, User } from '@/payload-types'

import { clear } from '../helpers/clear'
import { tinyPdf } from '../helpers/pdf'

let payload: Payload
let admin: User, sales: User, agronomist: User
let crop: Crop

const as = (user: User | null) => ({ user, overrideAccess: false }) as const
const password = 'long-enough-password'

beforeAll(async () => {
  payload = await getPayload({ config })
  expect(payload.db).toBeDefined()
  // Straight to the database: the hooks rightly refuse to remove the last admin
  await clear(payload, ['distributors', 'applications', 'crops', 'products', 'users'])
  // The first account asks for "sales" but must become the admin
  admin = await payload.create({
    collection: 'users',
    data: { name: 'Admin', email: 'admin@test.example', password, role: 'sales' },
  })
  sales = await payload.create({
    collection: 'users',
    data: { name: 'Sales', email: 'sales@test.example', password, role: 'sales' },
  })
  agronomist = await payload.create({
    collection: 'users',
    data: { name: 'Agronomist', email: 'agro@test.example', password, role: 'agronomist' },
  })
  crop = await payload.create({
    collection: 'crops',
    data: { slug: 'test-crop', name: 'حي', season: 's', intro: 'i', icon: 'wheat', color: '#1F7A3A', _status: 'published' },
  })
})

describe('users', () => {
  it('makes the first account an admin, and only the first', () => {
    expect([admin.role, sales.role, agronomist.role]).toEqual(['admin', 'sales', 'agronomist'])
  })

  it('refuses short passwords', async () => {
    await expect(
      payload.create({ collection: 'users', data: { name: 'x', email: 'x@test.example', password: 'short', role: 'sales' } }),
    ).rejects.toThrow('10')
  })

  it('never leaves the site without an admin', async () => {
    await expect(payload.update({ collection: 'users', id: admin.id, data: { role: 'sales' } })).rejects.toThrow()
    await expect(payload.delete({ collection: 'users', id: admin.id })).rejects.toThrow()
  })

  it('does not let staff promote themselves or see other accounts', async () => {
    const result = await payload.update({ collection: 'users', id: sales.id, data: { role: 'admin' }, ...as(sales) })
    expect(result.role).toBe('sales')
    const { docs } = await payload.find({ collection: 'users', ...as(sales) })
    expect(docs.map((u) => u.id)).toEqual([sales.id])
  })
})

describe('visitors', () => {
  it.each(['applications', 'messages', 'documents', 'users'] as const)('cannot read %s', async (collection) => {
    await expect(payload.find({ collection, ...as(null) })).rejects.toThrow()
  })

  it('cannot create applications through the API', async () => {
    await expect(payload.create({ collection: 'applications', data: {} as never, ...as(null) })).rejects.toThrow()
  })

  it('see published content but not drafts', async () => {
    const draft = await payload.create({ collection: 'crops', draft: true, data: { slug: 'hidden-crop' } as never })
    const { docs } = await payload.find({ collection: 'crops', ...as(null) })
    expect(docs.map((c) => c.slug)).toEqual(['test-crop'])
    await payload.delete({ collection: 'crops', id: draft.id })
  })
})

describe('agronomist', () => {
  const update = (data: Partial<Crop>, draft: boolean) =>
    payload.update({ collection: 'crops', id: crop.id, data, draft, ...as(agronomist) })
  const live = () => payload.findByID({ collection: 'crops', id: crop.id, ...as(null) })

  it('saves drafts without changing the live page', async () => {
    const saved = await update({ name: 'مسودة' }, true)
    expect(saved.name).toBe('مسودة')
    expect((await live()).name).toBe('حي')
  })

  it('cannot publish, edit the live page, unpublish or delete', async () => {
    await expect(update({ name: 'x', _status: 'published' }, false)).rejects.toThrow()
    await expect(update({ name: 'x', _status: 'published' }, true)).rejects.toThrow()
    await expect(update({ name: 'x' }, false)).rejects.toThrow()
    await expect(update({ _status: 'draft' }, false)).rejects.toThrow()
    await expect(payload.delete({ collection: 'crops', id: crop.id, ...as(agronomist) })).rejects.toThrow()
    expect((await live()).name).toBe('حي')
  })

  it('cannot put an old version live', async () => {
    const { docs } = await payload.findVersions({ collection: 'crops', where: { 'version._status': { equals: 'published' } } })
    await expect(payload.restoreVersion({ collection: 'crops', id: docs[0].id, ...as(agronomist) })).rejects.toThrow()
  })

  it('cannot read applications', async () => {
    await expect(payload.find({ collection: 'applications', ...as(agronomist) })).rejects.toThrow()
  })
})

describe('admin', () => {
  it('publishes what the agronomist wrote', async () => {
    const result = await payload.update({
      collection: 'crops',
      id: crop.id,
      data: { name: 'منشور', _status: 'published' },
      ...as(admin),
    })
    expect(result.name).toBe('منشور')
  })
})

describe('sales', () => {
  it('cannot change products or crops', async () => {
    await expect(payload.create({ collection: 'products', data: {} as never, ...as(sales) })).rejects.toThrow()
    await expect(
      payload.update({ collection: 'crops', id: crop.id, data: { name: 'x' }, draft: true, ...as(sales) }),
    ).rejects.toThrow()
  })

  it('handles applications, with a clean mobile number and a reference', async () => {
    const data = {
      fullName: 'محمد أحمد',
      company: 'النور',
      type: 'agent',
      governorate: 'gharbia',
      city: 'طنطا',
      address: 'شارع البحر',
      status: 'new',
    } as const
    const application = await payload.create({ collection: 'applications', data: { ...data, mobile: '+20 ١٠١٢٣٤٥٦٧٨' } })
    expect(application.mobile).toBe('01012345678')
    expect(application.reference).toMatch(/^STM-\d{8}$/)
    await expect(payload.create({ collection: 'applications', data: { ...data, mobile: '01812345678' } })).rejects.toThrow()

    const updated = await payload.update({
      collection: 'applications',
      id: application.id,
      data: { status: 'review' },
      ...as(sales),
    })
    expect(updated.status).toBe('review')
    await expect(payload.delete({ collection: 'applications', id: application.id, ...as(sales) })).rejects.toThrow()
  })

  it('cannot show a distributor without a location, and visitors only see visible ones', async () => {
    const data = { name: 'موزع', type: 'distributor', governorate: 'minya', city: 'c', address: 'a', phone: '01000000000' } as const
    const hidden = await payload.create({ collection: 'distributors', data, ...as(sales) })
    const seen = () => payload.count({ collection: 'distributors', ...as(null) }).then((r) => r.totalDocs)
    expect(await seen()).toBe(0)
    const show = (extra: object) =>
      payload.update({ collection: 'distributors', id: hidden.id, data: { visible: true, ...extra }, ...as(sales) })
    await expect(show({})).rejects.toThrow()
    await show({ location: { lat: 28.1, lng: 30.75 } })
    expect(await seen()).toBe(1)
  })
})

describe('accepting an application', () => {
  it('creates one hidden distributor, and hides it when the acceptance is taken back', async () => {
    const application = await payload.create({
      collection: 'applications',
      data: {
        fullName: 'منى',
        company: 'شركة القبول',
        type: 'agent',
        governorate: 'luxor',
        city: 'إسنا',
        address: 'شارع المحطة',
        mobile: '01112345678',
        status: 'new',
      },
    })
    const setStatus = (status: 'review' | 'accepted' | 'rejected') =>
      payload.update({ collection: 'applications', id: application.id, data: { status }, ...as(sales) })
    const find = async () =>
      (await payload.find({ collection: 'distributors', where: { application: { equals: application.id } } })).docs

    await setStatus('review')
    expect(await find()).toHaveLength(0)
    await setStatus('accepted')
    const [distributor] = await find()
    expect(distributor).toMatchObject({
      name: 'شركة القبول',
      type: 'agent',
      governorate: 'luxor',
      phone: '01112345678',
      visible: false,
    })
    await payload.update({
      collection: 'distributors',
      id: distributor.id,
      data: { visible: true, location: { lat: 25.29, lng: 32.55 } },
      ...as(sales),
    })
    await setStatus('rejected')
    expect((await find())[0].visible).toBe(false)
    await setStatus('accepted')
    expect(await find()).toHaveLength(1)
  })

  it('keeps the sales email private', async () => {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        salesEmail: 'private@test.example',
        email: 'public@test.example',
        phone: '1',
        whatsapp: '201000000000',
        address: 'a',
        stats: { founded: 2001, years: 25, capacity: 1, governorates: 1 },
      },
    })
    const read = (user: User | null) => payload.findGlobal({ slug: 'site-settings', ...as(user) })
    expect((await read(admin)).salesEmail).toBe('private@test.example')
    for (const user of [null, sales, agronomist]) expect((await read(user)).salesEmail).toBeUndefined()
    expect((await read(null)).email).toBe('public@test.example')
  })
})

describe('private documents', () => {
  const pdf = tinyPdf()
  const upload = (data: Buffer, name = 'سجل تجاري محمد.pdf') =>
    payload.create({
      collection: 'documents',
      data: {},
      file: { data, mimetype: 'application/pdf', name, size: data.length },
    })

  it('hides the applicant name in the stored file name', async () => {
    const doc = await upload(pdf)
    expect(doc.filename).toMatch(/^[0-9a-f-]{36}\.pdf$/)
    expect(doc.originalName).toBe('سجل تجاري محمد.pdf')
    await expect(payload.findByID({ collection: 'documents', id: doc.id, ...as(agronomist) })).rejects.toThrow()
    await payload.delete({ collection: 'documents', id: doc.id })
  })

  it('refuses files over 5 MB', async () => {
    await expect(upload(Buffer.concat([pdf, Buffer.alloc(5 * 1024 * 1024)]))).rejects.toThrow('5 MB')
  })
})
