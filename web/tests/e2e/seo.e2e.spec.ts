import { type APIRequestContext, expect, test } from '@playwright/test'

import { base } from '../helpers/base'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

// Build with SITE_INDEXABLE=true to check what the live site sends. Without it, search engines are kept out.
const live = process.env.SITE_INDEXABLE === 'true'

test('robots and noindex follow the setting', async ({ page, request }) => {
  const robots = await (await request.get(`${base}/robots.txt`)).text()
  await page.goto(`${base}/ar`)
  const noindex = page.locator('meta[name="robots"][content*="noindex"]')
  if (live) {
    expect(robots).toContain('Disallow: /admin')
    expect(robots).toContain(`Sitemap: ${base}/sitemap.xml`)
    await expect(noindex).toHaveCount(0)
  } else {
    expect(robots).toMatch(/Disallow: \/\s*$/m)
    await expect(noindex).toHaveCount(1)
  }
})

test('every page in the sitemap is complete and unique for search engines', async ({ page, request }) => {
  test.setTimeout(400_000)
  const xml = await (await request.get(`${base}/sitemap.xml`)).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  // 11 pages, 16 products, 9 crops, 8 deficiencies, 10 guides, 15 governorates, in two languages
  expect(urls.length).toBeGreaterThanOrEqual(138)
  expect(new Set(urls).size).toBe(urls.length)

  const problems: string[] = []
  const seen: Record<'title' | 'description', Map<string, string>> = { title: new Map(), description: new Map() }
  const images = new Set<string>()
  // The tags are in the HTML itself, so scripts, pictures and fonts are not needed here
  await page.route('**/*', (route) => (route.request().resourceType() === 'document' ? route.continue() : route.abort()))

  for (const url of urls) {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded' })
    if (response?.status() !== 200) problems.push(`${url} status ${response?.status()}`)
    const head = await page.evaluate(() => {
      const attribute = (selector: string, name: string) => document.querySelector(selector)?.getAttribute(name) ?? ''
      return {
        title: document.title,
        description: attribute('meta[name=description]', 'content'),
        canonical: attribute('link[rel=canonical]', 'href'),
        languages: Object.fromEntries(
          [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => [
            l.getAttribute('hreflang'),
            l.getAttribute('href'),
          ]),
        ) as Record<string, string>,
        image: attribute('meta[property="og:image"]', 'content'),
        ogUrl: attribute('meta[property="og:url"]', 'content'),
        data: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? ''),
      }
    })
    const path = new URL(url).pathname.replace(/^\/(ar|en)/, '')
    const expected = { ar: `${base}/ar${path}`, en: `${base}/en${path}`, 'x-default': `${base}/ar${path}` }
    if (head.canonical !== url) problems.push(`${url} canonical ${head.canonical}`)
    if (head.ogUrl !== url) problems.push(`${url} og:url ${head.ogUrl}`)
    if (JSON.stringify(head.languages) !== JSON.stringify(expected)) problems.push(`${url} hreflang ${JSON.stringify(head.languages)}`)
    if (head.description.length < 30 || head.description.length > 161) problems.push(`${url} description ${head.description.length}`)
    for (const key of ['title', 'description'] as const) {
      const other = seen[key].get(head[key])
      if (other) problems.push(`${url} has the same ${key} as ${other}`)
      seen[key].set(head[key], url)
    }
    images.add(head.image)
    const types = head.data.flatMap((text) => {
      const json = JSON.parse(text) as Record<string, unknown>
      if (json['@context'] !== 'https://schema.org') problems.push(`${url} JSON-LD without a context`)
      return (json['@graph'] as Record<string, unknown>[]) ?? [json]
    })
    const has = (type: RegExp) => types.some((t) => type.test(String(t['@type'])))
    if (path ? !has(/^BreadcrumbList$/) : !has(/^Organization$/)) problems.push(`${url} is missing its structured data`)
    if (path.startsWith('/news/') && !has(/Article$/)) problems.push(`${url} has no article data`)
    if (path.startsWith('/distributors/') && !has(/^Store$/)) problems.push(`${url} has no store data`)
  }
  for (const image of images) {
    const response = await request.get(image)
    if (!response.ok() || !response.headers()['content-type'].startsWith('image/')) problems.push(`share image ${image}`)
  }
  expect(problems).toEqual([])
})

test.describe('Site settings in the panel', () => {
  let staff: APIRequestContext
  const set = async (data: object) => {
    const response = await staff.post(`${base}/api/globals/site-settings`, { data })
    return response.status()
  }

  test.beforeAll(async ({ playwright }) => {
    await seedTestUser()
    staff = await playwright.request.newContext({ extraHTTPHeaders: { origin: base } })
    const { email, password } = testUser
    expect((await staff.post(`${base}/api/users/login`, { data: { email, password } })).status()).toBe(200)
  })
  test.afterAll(async () => {
    await set({ analyticsId: null, googleVerification: null })
    await staff.dispose()
    await cleanupTestUser()
  })

  test('contact and legal details change everywhere on the site', async ({ request }) => {
    const read = async () => (await staff.get(`${base}/api/globals/site-settings?depth=0`)).json()
    const { phone, whatsapp, email } = await read()
    try {
      expect(await set({ taxNumber: '12345' })).toBe(400)
      expect(await set({ whatsapp: '12' })).toBe(400)
      const details = { phone: '0554443322', whatsapp: '٠١٠١٢٣٤٥٦٧٨', email: 'new@test.example', taxNumber: '٩٨٧٦٥٤٣٢١', commercialRegister: '٤٥٦٧٨' }
      expect(await set(details)).toBe(200)
      expect(await read()).toMatchObject({ whatsapp: '201012345678', taxNumber: '987-654-321', commercialRegister: '45678' })
      for (const path of ['/ar', '/en', '/ar/contact']) {
        const page = async () => (await request.get(base + path)).text()
        await expect.poll(page, { timeout: 20_000 }).toContain('987-654-321')
        const html = await page()
        for (const text of ['45678', '0554443322', 'wa.me/201012345678', 'mailto:new@test.example']) expect(html, path).toContain(text)
        expect(html, path).not.toContain(`wa.me/${whatsapp}`)
      }
    } finally {
      expect(await set({ phone, whatsapp, email, taxNumber: null, commercialRegister: null })).toBe(200)
    }
    // Empty fields leave nothing behind, not even their label
    await expect.poll(async () => (await request.get(`${base}/ar/contact`)).text(), { timeout: 20_000 }).not.toMatch(/987-654-321|class="ftr-legal"/)
  })

  test('Google codes are refused unless they look right, then reach the pages and count contacts', async ({ page, request }) => {
    const home = async () => (await request.get(`${base}/ar`)).text()
    const before = await home()
    expect(before).not.toContain('googletagmanager')
    expect(await set({ analyticsId: "G-1');alert(1)//" })).toBe(400)
    expect(await set({ googleVerification: '"><script>' })).toBe(400)

    expect(await set({ analyticsId: 'G-TEST12345', googleVerification: 'abcDEF123_456-789abcDEF' })).toBe(200)
    await expect.poll(home, { timeout: 15_000 }).toContain('name="google-site-verification" content="abcDEF123_456-789abcDEF"')

    await page.route('https://www.googletagmanager.com/**', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: 'window.gaLoaded = true' }),
    )
    await page.goto(`${base}/ar/contact`)
    await page.waitForFunction(() => 'gaLoaded' in window)
    await page.evaluate(() => {
      // Count the click without leaving the page
      document.addEventListener('click', (event) => event.preventDefault())
    })
    await page.locator('.ci[href^="tel:"]').first().click()
    await page.locator('.ci[href^="https://wa.me"]').click()
    const events = await page.evaluate(() =>
      (window as unknown as { dataLayer: IArguments[] }).dataLayer.map((entry) => [...entry]).filter(([name]) => name === 'event'),
    )
    expect(events.map(([, name]) => name)).toEqual(['phone_click', 'whatsapp_click'])
  })
})
