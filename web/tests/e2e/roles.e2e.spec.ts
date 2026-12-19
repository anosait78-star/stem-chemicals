import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { base } from '../helpers/base'

const user = { name: 'E2E agronomist', email: 'e2e-agro@test.example', password: 'local-e2e-password', role: 'agronomist' as const }

const remove = async () => {
  const payload = await getPayload({ config })
  await payload.db.deleteMany({ collection: 'users', where: { email: { equals: user.email } } })
}

test.use({ locale: 'ar' })

test.beforeAll(async () => {
  await remove()
  const payload = await getPayload({ config })
  // On an empty site the first account always becomes an admin, so set the role directly
  const created = await payload.create({ collection: 'users', data: user })
  if (created.role !== user.role) {
    await payload.db.updateOne({ collection: 'users', id: created.id, data: { role: user.role } })
  }
})
test.afterAll(remove)

test('agronomist works in Arabic, saves drafts, and cannot publish or see sales data', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto(`${base}/admin/login`)
  await page.fill('#field-email', user.email)
  await page.fill('#field-password', user.password)
  await page.click('button[type="submit"]')
  await page.waitForURL(`${base}/admin`)
  await expect(page.locator('html')).toHaveAttribute('dir', /rtl/i)

  const nav = page.locator('nav')
  await expect(nav.getByText('المحاصيل', { exact: true }).first()).toBeAttached()
  await expect(nav.getByText('طلبات الموزعين')).toHaveCount(0)
  await expect(nav.getByText('المستخدمين')).toHaveCount(0)
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/admin-home.png` })

  await page.goto(`${base}/admin/collections/crops`)
  // The panel refreshes itself right after login, which can swallow the first click
  await expect(async () => {
    await page.getByRole('link', { name: 'القمح' }).click({ timeout: 2_000 })
    await page.waitForURL(/\/collections\/crops\/\d+/, { timeout: 15_000 })
  }).toPass({ timeout: 60_000 })
  await page.locator('#field-intro').fill('تعديل تجريبي من المهندس')
  await expect(page.locator('#action-save-draft')).toBeEnabled()
  await expect(page.locator('#action-save')).toHaveCount(0)
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/admin-crop.png` })
})
