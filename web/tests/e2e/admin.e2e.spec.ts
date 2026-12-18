import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { tinyPdf } from '../helpers/pdf'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

const base = 'http://localhost:30000'

test.beforeAll(seedTestUser)
test.afterAll(cleanupTestUser)

test('admin can open every section', async ({ page }) => {
  test.setTimeout(240_000) // each section compiles on first visit
  await login({ page, user: testUser })
  const sections = [
    'products', 'crops', 'deficiencies', 'posts', 'certificates', 'applications',
    'messages', 'distributors', 'documents', 'media', 'users',
  ]
  for (const section of sections) {
    await page.goto(`${base}/admin/collections/${section}`)
    await expect(page.locator('.collection-list')).toBeVisible()
  }
  await page.goto(`${base}/admin/globals/site-settings`)
  await expect(page.locator('#field-phone')).toBeVisible()
})

test('private documents open for staff only', async ({ page, playwright }) => {
  const payload = await getPayload({ config })
  const data = tinyPdf()
  const document = await payload.create({
    collection: 'documents',
    data: {},
    file: { data, mimetype: 'application/pdf', name: 'tax-card.pdf', size: data.length },
  })
  const url = `${base}/api/documents/file/${document.filename}`
  try {
    const visitor = await playwright.request.newContext()
    expect((await visitor.get(url)).status()).toBe(403)
    expect((await visitor.get(`${base}/api/documents/${document.id}`)).status()).toBe(403)
    expect((await visitor.get(`${base}/api/applications`)).status()).toBe(403)

    await login({ page, user: testUser })
    const opened = await page.request.get(url)
    expect(opened.status()).toBe(200)
    expect(Buffer.compare(await opened.body(), data)).toBe(0)
  } finally {
    await payload.delete({ collection: 'documents', id: document.id })
  }
})
