import { type APIRequestContext, expect, type Page, test } from '@playwright/test'

import { base } from '../helpers/base'
import { tinyPdf } from '../helpers/pdf'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

const mailbox = 'http://127.0.0.1:18025/api/v1'
const run = Date.now().toString().slice(-7)
const company = `شركة اختبار ${run}`

let staff: APIRequestContext

/** Each test comes from its own address, new in every run, so the rate limit of one does not stop another */
const network = `198.18.${Math.floor(Math.random() * 256)}`
let address = 0
const nextAddress = () => `${network}.${++address}`
// Locally the site reads x-real-ip. Behind Nginx it is Cloudflare's header that counts.
const from = (ip: string) => ({ 'x-real-ip': ip, 'cf-connecting-ip': ip })
const useAddress = async (page: Page, ip = nextAddress()) => {
  await page.route('**/api/forms/**', (route) =>
    route.continue({ headers: { ...route.request().headers(), ...from(ip) } }),
  )
}

const botCheckPassed = (page: Page) =>
  expect(page.locator('[name="cf-turnstile-response"]')).toHaveValue(/.+/, { timeout: 30_000 })

const list = async (collection: string, query = '') =>
  (await (await staff.get(`${base}/api/${collection}?limit=100&depth=0${query}`)).json()) as {
    docs: Record<string, unknown>[]
    totalDocs: number
  }

const mails = async (query: string) => {
  const response = await fetch(`${mailbox}/search?query=${encodeURIComponent(query)}`)
  return ((await response.json()) as { messages: { ID: string; Subject: string; To: { Address: string }[] }[] }).messages
}

test.beforeAll(async ({ playwright }) => {
  await seedTestUser()
  staff = await playwright.request.newContext({ extraHTTPHeaders: { origin: base } })
  const { email, password } = testUser
  expect((await staff.post(`${base}/api/users/login`, { data: { email, password } })).status()).toBe(200)
})

test.afterAll(async () => {
  // Through the running site, so its pages refresh as well
  for (const [collection, field] of [['distributors', 'name'], ['applications', 'company'], ['messages', 'name']]) {
    const { docs } = await list(collection, `&where[${field}][contains]=${encodeURIComponent('اختبار')}`)
    for (const doc of docs) {
      await staff.delete(`${base}/api/${collection}/${doc.id}`)
      if (doc.taxCard) await staff.delete(`${base}/api/documents/${doc.taxCard}`)
    }
  }
  await staff.dispose()
  await cleanupTestUser()
})

test('from the application form to the map', async ({ page, browser }) => {
  test.setTimeout(180_000)
  const governoratePage = `${base}/ar/distributors/luxor`
  expect((await page.goto(governoratePage))?.status(), 'no distributor in Luxor yet').toBe(404)

  // 1. The visitor makes mistakes, then applies from a phone
  await useAddress(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto(`${base}/ar/become-a-distributor`)
  await page.getByRole('button', { name: 'إرسال الطلب' }).click()
  await expect(page.locator('.field .err')).toHaveCount(7)
  await expect(page.getByLabel('الاسم بالكامل')).toBeFocused()
  await page.getByLabel('رقم الموبايل').fill('0181234')
  await expect(page.getByText('رقم الموبايل لازم يكون مصري صحيح')).toBeVisible()

  await page.getByLabel('الاسم بالكامل').fill('سارة محمود')
  await page.getByLabel('اسم الشركة أو المحل').fill(company)
  await page.getByText('وكيل معتمد', { exact: true }).click()
  await page.getByLabel('المحافظة').selectOption('luxor')
  await page.getByLabel('المركز أو المدينة').fill('إسنا')
  await page.getByLabel('العنوان').fill('شارع المحطة بجوار الجمعية')
  await page.getByLabel('رقم الموبايل').fill('٠١١١٢٣٤٥٦٧٨')
  await page.getByLabel('الإيميل').fill(`applicant-${run}@test.example`)
  await page.getByLabel('البطاقة الضريبية').setInputFiles({ name: 'بطاقة.pdf', mimeType: 'application/pdf', buffer: tinyPdf() })
  await page.getByText('يوريا ستيم 46%', { exact: true }).first().click()
  await expect(page.locator('.field .err')).toHaveCount(0)
  await botCheckPassed(page)
  await page.getByRole('button', { name: 'إرسال الطلب' }).click()
  await expect(page.getByRole('heading', { name: 'تم استلام طلبك' })).toBeVisible({ timeout: 20_000 })
  const reference = (await page.locator('.ref .ltr').textContent())!
  expect(reference).toMatch(/^STM-\d{8}$/)

  // 2. It is saved, and both emails arrive
  const { docs } = await list('applications', `&where[reference][equals]=${reference}`)
  expect(docs[0]).toMatchObject({ company, mobile: '01112345678', status: 'new', governorate: 'luxor' })
  expect(docs[0].products).toHaveLength(1)
  expect(docs[0].taxCard).toBeTruthy()
  await expect.poll(async () => (await mails(reference)).length, { timeout: 20_000 }).toBe(2)
  expect((await mails(reference)).map((m) => m.To[0].Address)).toContain(`applicant-${run}@test.example`)

  // 3. Sales accept it. The distributor exists but visitors cannot see it yet.
  const accepted = await staff.patch(`${base}/api/applications/${docs[0].id}`, { data: { status: 'accepted' } })
  expect(accepted.status()).toBe(200)
  const created = (await list('distributors', `&where[application][equals]=${docs[0].id}`)).docs
  expect(created).toHaveLength(1)
  expect(created[0].visible).toBe(false)
  expect((await page.goto(governoratePage))?.status(), 'still hidden').toBe(404)

  // 4. They click its place on the map in the panel and show it
  const panel = await browser.newPage({ storageState: await staff.storageState(), viewport: { width: 1280, height: 900 } })
  await panel.goto(`${base}/admin/collections/distributors/${created[0].id}`)
  const map = panel.locator('.location-picker')
  await map.scrollIntoViewIfNeeded()
  await expect(map.locator('.leaflet-tile-pane')).toBeAttached()
  await map.click({ position: { x: 200, y: 170 } })
  await expect(panel.locator('#field-location__lat')).toHaveValue(/^2\d(\.\d+)?$/)
  await panel.locator('#field-visible').check()
  await panel.locator('#action-save').click()
  await expect.poll(async () => (await list('distributors', `&where[id][equals]=${created[0].id}`)).docs[0].visible).toBe(true)
  await panel.close()

  // 5. Now everyone finds it
  await expect.poll(async () => (await page.goto(governoratePage))?.status(), { timeout: 15_000 }).toBe(200)
  await expect(page.locator('h1')).toContainText('الأقصر')
  await page.locator('.ditem').getByRole('button', { name: company }).click()
  await expect(page.locator('.leaflet-popup').getByText(company)).toBeVisible()
})

test('distributor map: pins, popup, filters and list work together', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`${base}/ar/distributors`)
  const pins = page.locator('.leaflet-marker-icon')
  const items = page.locator('.ditem')
  const total = await items.count()
  expect(total).toBeGreaterThanOrEqual(15)
  await expect(pins).toHaveCount(total)
  await page.getByLabel('المحافظة').selectOption('minya')
  await expect(items).toHaveCount(1)
  await expect(pins).toHaveCount(1)
  await pins.first().click()
  const popup = page.locator('.leaflet-popup')
  await expect(popup.getByText('الصعيد للأسمدة')).toBeVisible()
  await expect(popup.getByRole('link', { name: 'اتصال' })).toHaveAttribute('href', 'tel:01001234511')
  await expect(popup.getByRole('link', { name: 'واتساب' })).toHaveAttribute('href', 'https://wa.me/201001234511')
  await expect(popup.getByRole('link', { name: 'الاتجاهات' })).toHaveAttribute('href', /destination=28\.1099,30\.7503/)
  // Everything inside the popup stays inside its white box
  const box = (await popup.locator('.leaflet-popup-content-wrapper').boundingBox())!
  for (const part of await popup.locator('.pop h3, .pop p, .pop a').all()) {
    const inner = (await part.boundingBox())!
    expect(inner.x).toBeGreaterThanOrEqual(box.x)
    expect(inner.x + inner.width).toBeLessThanOrEqual(box.x + box.width)
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/p4-popup.png` })
  await popup.locator('.leaflet-popup-close-button').click()
  await expect(popup).toHaveCount(0)
  await page.getByLabel('المحافظة').selectOption('')
  await page.getByPlaceholder('ابحث باسم الموزع…').fill('الدلتا')
  await expect(items).toHaveCount(1)
  expect(errors).toEqual([])
})

test('quote and contact forms are saved and emailed', async ({ page }) => {
  await useAddress(page)
  await page.goto(`${base}/ar/products/npk-20`)
  await page.getByRole('button', { name: 'اطلب عرض سعر' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('المنتج')).toHaveValue(/\d+/)
  await dialog.getByLabel('الاسم بالكامل').fill('اختبار السعر')
  await dialog.getByLabel('رقم الموبايل').fill('01012345678')
  await dialog.getByLabel('الكمية (طن)').fill('12.5')
  await botCheckPassed(page)
  await dialog.getByRole('button', { name: 'اطلب عرض سعر' }).click()
  await expect(dialog.getByText('تم استلام طلب عرض السعر')).toBeVisible({ timeout: 20_000 })

  await page.goto(`${base}/ar/contact`)
  await page.getByLabel('الاسم بالكامل').fill('اختبار التواصل')
  await page.getByLabel('رقم الموبايل').fill('01212345678')
  await page.getByLabel('رسالتك').fill(`رسالة تجريبية رقم ${run}`)
  await botCheckPassed(page)
  await page.getByRole('button', { name: 'إرسال', exact: true }).click()
  await expect(page.getByText('تم إرسال رسالتك')).toBeVisible({ timeout: 20_000 })

  const { docs } = await list('messages', `&where[name][contains]=${encodeURIComponent('اختبار')}`)
  expect(docs.map((m) => m.kind).sort()).toEqual(['contact', 'quote'])
  expect(docs.find((m) => m.kind === 'quote')).toMatchObject({ tons: 12.5 })
  await expect.poll(async () => (await mails(run)).length, { timeout: 20_000 }).toBeGreaterThan(0)
})

test('the English application form works too', async ({ page }) => {
  await useAddress(page)
  await page.goto(`${base}/en/become-a-distributor`)
  const send = page.getByRole('button', { name: 'Submit request' })
  await send.click()
  await expect(page.locator('.field .err')).toHaveCount(7)
  await expect(page.getByText('This field is required').first()).toBeVisible()
  await page.getByLabel('Full name').fill('Sara Mahmoud')
  await page.getByLabel('Company or shop name').fill(`${company} English`)
  await page.getByText('Authorized agent', { exact: true }).click()
  await page.getByLabel('Governorate').selectOption('luxor')
  await page.getByLabel('District or city').fill('Esna')
  await page.locator('[name="address"]').fill('Station street 5')
  await page.getByLabel('Mobile number').fill('01112345678')
  await botCheckPassed(page)
  await send.click()
  await expect(page.getByRole('heading', { name: 'Your request was received' })).toBeVisible({ timeout: 20_000 })
})

test('without the bot check nothing is sent, and the visitor is told', async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/**', (route) => route.abort())
  let sent = 0
  page.on('request', (r) => r.url().includes('/api/forms/') && sent++)
  await page.goto(`${base}/ar/contact`)
  await page.getByLabel('الاسم بالكامل').fill('اختبار التواصل')
  await page.getByLabel('رقم الموبايل').fill('01212345678')
  await page.getByLabel('رسالتك').fill('رسالة تجريبية من غير تحقق')
  await page.getByRole('button', { name: 'إرسال', exact: true }).click()
  await expect(page.locator('.form-problem')).toContainText('روبوت')
  expect(sent).toBe(0)
})

test.describe('the server refuses', () => {
  const contact = { name: 'اختبار هجوم', mobile: '01012345678', email: '', subject: 's', message: 'رسالة طويلة كفاية' }
  const token = { 'cf-turnstile-response': 'XXXX.DUMMY.TOKEN.XXXX' }
  const post = (request: APIRequestContext, multipart: object, options: { form?: string; headers?: object } = {}) =>
    request.post(`${base}/api/forms/${options.form ?? 'contact'}`, {
      multipart: multipart as never,
      headers: { origin: base, ...from(nextAddress()), ...options.headers } as never,
    })
  const saved = async () => (await list('messages', `&where[name][equals]=${encodeURIComponent(contact.name)}`)).totalDocs

  test('other sites, unknown forms, bots, bad values and floods', async ({ request }) => {
    expect((await post(request, { ...contact, ...token }, { headers: { origin: 'https://evil.example' } })).status()).toBe(403)
    expect((await post(request, { ...contact, ...token }, { form: 'users' })).status()).toBe(404)
    expect((await post(request, contact)).status(), 'no bot check').toBe(400)
    const invalid = await post(request, { ...contact, ...token, mobile: '123' })
    expect(invalid.status()).toBe(422)
    expect(await invalid.json()).toMatchObject({ errors: { mobile: 'err_mobile' } })
    // The trap answers "ok" and saves nothing
    expect((await post(request, { ...contact, ...token, website: 'http://spam' })).status()).toBe(200)
    expect(await saved()).toBe(0)

    const flood = from(nextAddress())
    const statuses: number[] = []
    for (let i = 0; i < 11; i++) statuses.push((await post(request, contact, { headers: flood })).status())
    expect(statuses.slice(0, 10)).not.toContain(429)
    expect(statuses[10]).toBe(429)
  })

  test('files that are not what they say, without leaving any behind', async ({ request }) => {
    const before = (await list('documents')).totalDocs
    const application = {
      ...{ fullName: 'اختبار ملف', company: 'اختبار ملف', type: 'agent', governorate: 'minya', city: 'c' },
      ...{ address: 'address', mobile: '01012345678', email: '', yearsOfExperience: '', monthlyTons: '' },
      ...{ hasWarehouse: '', notes: '', ...token },
    }
    const good = { name: 'ok.pdf', mimeType: 'application/pdf', buffer: tinyPdf() }
    const fake = { name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('<script>alert(1)</script>') }
    const response = await post(request, { ...application, commercialRegister: good, taxCard: fake }, { form: 'application' })
    expect(response.status()).toBe(422)
    expect(await response.json()).toMatchObject({ error: 'err_file_bad' })
    const huge = { name: 'huge.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(12 * 1024 * 1024) }
    expect((await post(request, { ...application, taxCard: huge }, { form: 'application' })).status()).toBe(413)
    expect((await list('documents')).totalDocs).toBe(before)
    expect((await list('applications', `&where[company][equals]=${encodeURIComponent('اختبار ملف')}`)).totalDocs).toBe(0)
  })
})
