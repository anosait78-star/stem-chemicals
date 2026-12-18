import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

export const testUser = {
  name: 'E2E admin',
  email: 'e2e@test.example',
  password: 'local-e2e-password',
  role: 'admin' as const,
}

const where = { email: { equals: testUser.email } }

/** Straight to the database: the hooks rightly refuse to delete the last admin */
export async function cleanupTestUser(): Promise<void> {
  const payload = await getPayload({ config })
  await payload.db.deleteMany({ collection: 'users', where })
}

export async function seedTestUser(): Promise<void> {
  await cleanupTestUser()
  const payload = await getPayload({ config })
  await payload.create({ collection: 'users', data: testUser })
}
