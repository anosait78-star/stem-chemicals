import { getPayload } from 'payload'
import { expect, it } from 'vitest'

import config from '@/payload.config'

// Needs Mailpit (pnpm db:up). Its inbox UI port is set in docker-compose.yml.
it('delivers email to the local inbox', async () => {
  const payload = await getPayload({ config })
  const subject = `اختبار ${Date.now()}`
  await payload.sendEmail({ to: 'sales@stem-chemicals.example', subject, text: 'test' })

  const response = await fetch('http://127.0.0.1:18025/api/v1/messages?limit=20')
  const { messages } = (await response.json()) as { messages: { Subject: string }[] }
  expect(messages.map((m) => m.Subject)).toContain(subject)
})
