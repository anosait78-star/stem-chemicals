import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'
import { base } from '../helpers/base'
import { login } from '../helpers/login'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

const WIDTHS = [360, 768, 1280]

for (const locale of ['ar', 'en']) {
  test(`every ${locale} page works at every width, with no dead links`, async ({ page }) => {
    test.setTimeout(400_000)
    const problems: string[] = []
    let current = ''
    page.on('console', (m) => m.type() === 'error' && problems.push(`${current} console: ${m.text()}`))
    // Leaving a page cancels what it was still loading, which is fine
    page.on('requestfailed', (r) => {
      const why = r.failure()?.errorText
      if (why !== 'net::ERR_ABORTED') problems.push(`${current} request: ${r.url()} ${why}`)
    })
    page.on('pageerror', (e) => problems.push(`${current} error: ${e.message}`))

    const queue = [`/${locale}`]
    const seen = new Set(queue)
    for (const path of queue) {
      current = path
      const response = await page.goto(base + path, { waitUntil: 'load' })
      if (response?.status() !== 200) problems.push(`${path} status ${response?.status()}`)
      const report = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        dir: document.documentElement.dir,
        title: document.title,
        description: document.querySelector('meta[name=description]')?.getAttribute('content') ?? '',
        untranslated: document.body.innerText.match(/\b(ui|site|privacy)\.[a-zA-Z_]+/g) ?? [],
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')!.split(/[?#]/)[0]),
        brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
      }))
      if (report.h1 !== 1) problems.push(`${path} has ${report.h1} h1`)
      if (report.dir !== (locale === 'ar' ? 'rtl' : 'ltr')) problems.push(`${path} dir ${report.dir}`)
      if (!report.title || !report.description) problems.push(`${path} has no title or description`)
      if (report.untranslated.length) problems.push(`${path} untranslated: ${report.untranslated}`)
      if (report.brokenImages.length) problems.push(`${path} broken images: ${report.brokenImages}`)
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 })
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        if (wide > 0) problems.push(`${path} is ${wide}px too wide at ${width}px`)
      }
      for (const link of report.links) {
        if (link.startsWith(`/${locale}`) && !seen.has(link)) {
          seen.add(link)
          queue.push(link)
        }
      }
    }
    expect(problems).toEqual([])
    // 11 pages, 16 products, 9 crops, 8 deficiencies, 10 guides
    expect(seen.size).toBeGreaterThanOrEqual(54)
  })
}

test('root goes to Arabic, and the language link keeps the page', async ({ page }) => {
  await page.goto(base)
  await expect(page).toHaveURL(`${base}/ar`)
  await page.goto(`${base}/ar/products/urea-46`)
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(`${base}/en/products/urea-46`)
  await expect(page.locator('h1')).toHaveText('STEM Urea 46%')
})

test('unknown pages show a translated 404', async ({ page }) => {
  for (const path of ['/ar/nope', '/ar/products/nope', '/ar/a/b/c']) {
    const response = await page.goto(base + path)
    expect(response?.status(), path).toBe(404)
    await expect(page.getByText('الصفحة دي مش موجودة')).toBeVisible()
  }
})

test('product finder filters, searches, and keeps the filters in the address', async ({ page }) => {
  const cards = page.locator('.results .pcard')
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`${base}/ar/products`)
  await expect(cards).toHaveCount(16)
  await page.getByText('بوتاسيوم', { exact: true }).click()
  await expect(cards).toHaveCount(5)
  await page.getByText('سائل', { exact: true }).first().click()
  await expect(page.getByText('مفيش منتجات مطابقة')).toBeVisible()
  await expect(page).toHaveURL(/element=K&form=liquid/)
  await page.reload()
  await expect(page.getByText('مفيش منتجات مطابقة')).toBeVisible()
  await page.locator('.f-head .link').click()
  await expect(cards).toHaveCount(16)
  // Typed the way people type: hamza and ta marbuta should not matter
  await page.getByRole('searchbox').fill('يوريا')
  await expect(cards).toHaveCount(2)
  await page.goto(`${base}/ar/products?crop=wheat`)
  await expect(page.locator('select')).toHaveValue('wheat')
  await expect(cards).toHaveCount(9)
})

test('phone: menu and filter sheet open, close, and lead to pages', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto(`${base}/ar`)
  await page.getByRole('button', { name: 'القايمة' }).click()
  const drawer = page.locator('.drawer')
  await expect(drawer).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(drawer).not.toBeInViewport()
  await page.getByRole('button', { name: 'القايمة' }).click()
  await drawer.getByRole('link', { name: 'المنتجات' }).click()
  await expect(page).toHaveURL(`${base}/ar/products`)
  await expect(drawer).not.toBeInViewport()
  await page.getByRole('button', { name: 'الفلاتر' }).click()
  await page.locator('.filters').getByText('سائل', { exact: true }).click()
  await page.getByRole('button', { name: /عرض النتايج \(2\)/ }).click()
  await expect(page.locator('.results .pcard')).toHaveCount(2)
})

test('dark theme is remembered', async ({ page }) => {
  await page.goto(`${base}/ar`)
  await page.getByRole('button', { name: 'تغيير الوضع' }).click()
  await page.goto(`${base}/ar/about`)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test.describe('editing in the panel', () => {
  test.beforeAll(seedTestUser)
  test.afterAll(cleanupTestUser)

  test('published changes reach the site, drafts do not', async ({ page, playwright }) => {
    test.setTimeout(120_000)
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'products', where: { slug: { equals: 'urea-46' } }, depth: 0 })
    const { id, grade } = docs[0]
    const visitor = await playwright.request.newContext()
    const shown = async (path: string) => (await visitor.get(base + path)).text()

    await login({ page, user: testUser })
    const save = async (value: string, draft: boolean) => {
      const response = await page.request.patch(`${base}/api/products/${id}?draft=${draft}`, {
        headers: { origin: base },
        data: { grade: value, _status: draft ? 'draft' : 'published' },
      })
      expect(response.status()).toBe(200)
    }
    try {
      expect(await shown('/ar/products/urea-46')).toContain(grade)
      await save('DRAFT-ONLY', true)
      expect(await shown('/ar/products/urea-46')).not.toContain('DRAFT-ONLY')
      await save('LIVE-EDIT', false)
      for (const path of ['/ar/products/urea-46', '/en/products/urea-46', '/ar/products', '/ar']) {
        await expect.poll(() => shown(path), { message: path, timeout: 15_000 }).toContain('LIVE-EDIT')
      }
    } finally {
      await save(grade, false)
    }
  })
})

test('every block that fades in becomes visible when reached', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${base}/ar`)
  const blocks = page.locator('.rv')
  const count = await blocks.count()
  expect(count).toBeGreaterThan(15)
  // Jump straight to the end first, the way people do, then walk back up
  await page.keyboard.press('End')
  for (let i = count - 1; i >= 0; i--) {
    await blocks.nth(i).scrollIntoViewIfNeeded()
    await expect(blocks.nth(i)).toHaveCSS('opacity', '1')
  }
})

test('button text keeps its own color', async ({ page }) => {
  await page.goto(`${base}/ar/crops/wheat`)
  await expect(page.locator('a.btn-p').first()).toHaveCSS('color', 'rgb(255, 255, 255)')
  await page.goto(`${base}/ar/become-a-distributor`)
  await expect(page.locator('button.btn-p')).toHaveCSS('color', 'rgb(255, 255, 255)')
  await expect(page.locator('.wa-float')).toHaveCSS('color', 'rgb(255, 255, 255)')
})
