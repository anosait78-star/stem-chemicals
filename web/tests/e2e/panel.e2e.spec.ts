import { expect, type Page, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { base } from '../helpers/base'
import { login } from '../helpers/login'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

const company = 'شركة اختبار اللوحة'
const sender = 'مرسل اختبار اللوحة'

const clean = async () => {
  const payload = await getPayload({ config })
  await payload.db.deleteMany({ collection: 'applications', where: { company: { equals: company } } })
  await payload.db.deleteMany({ collection: 'messages', where: { name: { equals: sender } } })
}

test.use({ locale: 'ar', actionTimeout: 20_000 })

test.beforeAll(async () => {
  await clean()
  await seedTestUser()
  const payload = await getPayload({ config })
  await payload.create({
    collection: 'applications',
    data: { status: 'new', fullName: 'اسم للتجربة', company, type: 'distributor', governorate: 'minya', city: 'المنيا', address: 'شارع التجربة', mobile: '01012345678' },
  })
  await payload.create({ collection: 'messages', data: { kind: 'quote', name: sender, mobile: '01012345678', subject: 'سعر اليوريا' } })
})
test.afterAll(async () => {
  await clean()
  await cleanupTestUser()
})

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, caret: 'initial' })
}
const noSidewaysScroll = (page: Page) =>
  expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.visualViewport!.width)).toBeLessThanOrEqual(0)

test('home shows what is waiting, and quick search opens it', async ({ page }) => {
  test.setTimeout(240_000)
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto(`${base}/admin/login`)
  await expect(page.locator('.stm-login-title')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await shot(page, 'login')
  await login({ page, user: testUser })

  await expect(page.locator('.stm-list').getByText(company)).toBeVisible()
  await expect(page.locator('.stm-list').getByText(sender)).toBeVisible()
  await expect(page.locator('#nav-applications .stm-badge')).toBeVisible()
  await shot(page, 'home-light')
  await noSidewaysScroll(page)

  // Every "needs you" row leads to a list that shows as many as the row promised
  for (const row of await page.locator('section[aria-labelledby="stm-todo"] li a').all()) {
    const promised = Number((await row.locator('.stm-row-count').innerText()).replace(/\D/g, ''))
    const address = new URL((await row.getAttribute('href'))!, base)
    const slug = address.pathname.split('/').pop()
    const answer = await page.request.get(`${base}/api/${slug}${address.search}&limit=1&draft=true`, { headers: { origin: base } })
    expect((await answer.json()).totalDocs, address.search).toBe(promised)
  }

  await expect(page.locator('#nav-products')).toBeVisible()
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox', { name: 'دوّر على منتج أو طلب أو قسم' })
  await search.fill('اختبار اللوحة')
  await expect(page.getByRole('option')).toHaveCount(2)
  await shot(page, 'search')
  await page.keyboard.press('Escape')
  await expect(search).toBeHidden()
  await page.keyboard.press('Control+k')
  await search.fill(company)
  await expect(page.getByRole('option')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await page.waitForURL(/\/collections\/applications\/\d+/)
  await expect(page.locator('#field-company')).toHaveValue(company)
  await shot(page, 'edit')

  await page.goto(`${base}/admin/collections/applications`)
  await expect(page.locator('.cell-status .stm-pill').first()).toBeVisible()
  await shot(page, 'list')

  await page.locator('.stm-segment button').nth(1).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto(`${base}/admin`)
  await expect(page.locator('.stm-tiles')).toBeVisible()
  await shot(page, 'home-dark')
  await page.goto(`${base}/admin/collections/products`)
  await expect(page.locator('.collection-list')).toBeVisible()
  await shot(page, 'products-dark')
  expect(problems).toEqual([])
})

test('the panel fits a phone', async ({ browser }) => {
  const page = await browser.newPage({ locale: 'ar', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  test.setTimeout(180_000)
  await login({ page, user: testUser })
  await expect(page.locator('.stm-tiles')).toBeVisible()
  await noSidewaysScroll(page)
  await shot(page, 'phone-home')
  await page.locator('.app-header__mobile-nav-toggler').click()
  await expect(page.locator('#nav-products')).toBeVisible()
  // The menu slides in, and must end up filling the screen
  await page.waitForTimeout(1_000)
  expect(await page.locator('aside.nav').boundingBox()).toMatchObject({ x: 0, width: 390 })
  await noSidewaysScroll(page)
  await shot(page, 'phone-menu')
  await page.locator('#nav-applications').click()
  await page.waitForURL(/collections\/applications/)
  await noSidewaysScroll(page)
  await shot(page, 'phone-list')

  // Forms, the text editor and long titles stay inside the screen too, on a phone and on a computer
  const { docs } = await (await page.request.get(`${base}/api/posts?limit=1&depth=0&draft=true&sort=-title`, { headers: { origin: base } })).json()
  for (const path of [`posts/${docs[0].id}`, 'products/create', 'crops/create', 'distributors/create']) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${base}/admin/collections/${path}`)
    await expect(page.locator('.document-fields')).toBeVisible()
    if (path.startsWith('posts')) await expect(page.locator('.link-editor')).toBeAttached()
    await noSidewaysScroll(page)
    await page.setViewportSize({ width: 1280, height: 900 })
    await noSidewaysScroll(page)
  }
  await page.close()
})

test('the panel starts light on a dark device, and remembers a choice of dark', async ({ browser }) => {
  test.setTimeout(120_000)
  const page = await browser.newPage({ locale: 'ar', viewport: { width: 1600, height: 1000 }, colorScheme: 'dark' })
  const first = await page.goto(`${base}/admin/login`)
  expect(await first!.text()).toContain('data-theme="light"') // drawn light at once, no flash
  await login({ page, user: testUser })
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-theme', 'light')
  await page.locator('.stm-segment button').nth(1).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await page.close()
})
