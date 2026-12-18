import { expect, test } from '@playwright/test'

const base = 'http://localhost:30000'

test('root redirects to the Arabic site', async ({ page }) => {
  await page.goto(base)
  await expect(page).toHaveURL(`${base}/ar`)
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('h1')).toHaveText('سماد مصري بجودة عالمية لمحصول أوفر')
})

test('language link switches to English', async ({ page }) => {
  await page.goto(`${base}/ar`)
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(`${base}/en`)
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
})

test('home fits a 360px phone with no console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto(`${base}/ar`, { waitUntil: 'networkidle' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  expect(errors).toEqual([])
})
