import { type APIRequestContext, expect, test } from '@playwright/test'

import { base } from '../helpers/base'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

const mailbox = 'http://127.0.0.1:18025/api/v1'
const { email, password } = testUser

test.beforeAll(seedTestUser)
test.afterAll(cleanupTestUser)

const signIn = async (request: APIRequestContext) => {
  const response = await request.post(`${base}/api/users/login`, { headers: { origin: base }, data: { email, password } })
  expect(response.status()).toBe(200)
  return response
}

test('pages, files and the API carry the protective headers', async ({ request }) => {
  for (const path of ['/ar', '/admin/login', '/api/products', '/icons.svg']) {
    const headers = (await request.get(base + path)).headers()
    expect(headers['x-content-type-options'], path).toBe('nosniff')
    expect(headers['x-frame-options'], path).toBe('SAMEORIGIN')
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'self'")
    expect(headers['x-powered-by'], path).toBeUndefined()
  }
})

test('visitors can read nothing private and write nothing at all', async ({ request }) => {
  const closed = ['users', 'applications', 'messages', 'documents', 'payload-preferences', 'payload-locked-documents', 'products/versions', 'posts/versions']
  for (const path of closed) expect((await request.get(`${base}/api/${path}`)).status(), path).toBe(403)
  for (const path of ['users', 'products', 'posts', 'media', 'distributors', 'applications', 'messages', 'globals/site-settings']) {
    const response = await request.post(`${base}/api/${path}`, { headers: { origin: base }, data: { name: 'x' } })
    expect(response.status(), path).toBe(403)
  }
  const register = await request.post(`${base}/api/users/first-register`, {
    data: { name: 'x', email: 'intruder@test.example', password: 'intruder-password' },
  })
  expect(register.status()).toBe(403)

  const drafts = await request.get(`${base}/api/posts?draft=true&limit=0&where[_status][equals]=draft`)
  expect((await drafts.json()).docs ?? []).toEqual([])
  const distributors = await (await request.get(`${base}/api/distributors?limit=0&depth=2`)).text()
  expect(distributors).not.toContain('"application"')
  const settings = await (await request.get(`${base}/api/globals/site-settings`)).text()
  expect(settings).not.toContain('salesEmail')
})

test('visitors cannot use the data API, and nobody can make it load without end', async ({ request }) => {
  for (const path of ['products', 'crops?depth=10&limit=0', 'deficiencies', 'posts', 'certificates', 'distributors', 'media', 'products/count', 'products/1', 'globals/site-settings']) {
    expect((await request.get(`${base}/api/${path}`)).status(), path).toBe(403)
  }
  await signIn(request)
  const read = async (depth: number) => {
    const response = await request.get(`${base}/api/products?limit=0&depth=${depth}`, { headers: { origin: base }, timeout: 20_000 })
    expect(response.status()).toBe(200)
    return (await response.body()).length
  }
  expect(await read(10)).toBe(await read(2))
})

test('another site cannot use the session of someone signed in', async ({ request }) => {
  const cookie = (await signIn(request)).headers()['set-cookie']
  expect(cookie).toContain('HttpOnly')
  expect(cookie).toContain('SameSite=Lax')
  if (base.startsWith('https:')) expect(cookie).toContain('Secure')

  const me = async (headers: Record<string, string>) =>
    (await (await request.get(`${base}/api/users/me`, { headers })).json()).user
  expect(await me({ origin: base })).toMatchObject({ email })
  expect(await me({ origin: 'https://evil.example' })).toBeNull()
  const write = await request.post(`${base}/api/globals/site-settings`, { headers: { origin: 'https://evil.example' }, data: {} })
  expect(write.status()).toBe(403)
})

test('the reset link always leads to our own panel', async ({ request }) => {
  const since = Date.now()
  const asked = await request.post(`${base}/api/users/forgot-password`, {
    headers: { origin: base, 'x-forwarded-host': 'evil.example' },
    data: { email },
  })
  expect(asked.status()).toBe(200)
  const find = async () => {
    const { messages } = await (await fetch(`${mailbox}/search?query=${encodeURIComponent(`to:${email}`)}`)).json()
    return messages.find((m: { Created: string }) => Date.parse(m.Created) >= since - 2000)?.ID as string | undefined
  }
  await expect.poll(find, { timeout: 20_000 }).toBeTruthy()
  const { HTML } = await (await fetch(`${mailbox}/message/${await find()}`)).json()
  expect(HTML).toContain(`href="${base}/admin/reset/`)
  expect(HTML).not.toContain('evil.example')

  // An unknown address gets the same answer, so nobody can find out who has an account
  const unknown = await request.post(`${base}/api/users/forgot-password`, { headers: { origin: base }, data: { email: 'nobody@test.example' } })
  expect(unknown.status()).toBe(200)
  expect(await unknown.text()).toBe(await asked.text())
})
