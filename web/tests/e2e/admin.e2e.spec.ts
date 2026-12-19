import { expect, test } from '@playwright/test'

import { base } from '../helpers/base'
import { login } from '../helpers/login'
import { tinyPdf } from '../helpers/pdf'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'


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
  const data = tinyPdf()
  await login({ page, user: testUser })
  const uploaded = await page.request.post(`${base}/api/documents`, {
    headers: { origin: base },
    multipart: { _payload: '{}', file: { name: 'tax-card.pdf', mimeType: 'application/pdf', buffer: data } },
  })
  expect(uploaded.status()).toBe(201)
  const document = (await uploaded.json()).doc
  const url = `${base}/api/documents/file/${document.filename}`
  try {
    const visitor = await playwright.request.newContext()
    expect((await visitor.get(url)).status()).toBe(403)
    expect((await visitor.get(`${base}/api/documents/${document.id}`)).status()).toBe(403)
    expect((await visitor.get(`${base}/api/applications`)).status()).toBe(403)

    const opened = await page.request.get(url, { headers: { origin: base } })
    expect(opened.status()).toBe(200)
    expect(Buffer.compare(await opened.body(), data)).toBe(0)
  } finally {
    await page.request.delete(`${base}/api/documents/${document.id}`, { headers: { origin: base } })
  }
})
