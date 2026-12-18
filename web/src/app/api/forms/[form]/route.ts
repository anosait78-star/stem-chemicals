import config from '@payload-config'
import { hasLocale } from 'next-intl'
import { after } from 'next/server'
import { getPayload, type Payload } from 'payload'

import { routing } from '@/i18n/routing'
import { checkForm, FILE_FIELDS, formSchemas, type FormName, TRAP_FIELD } from '@/lib/forms'
import { notifyApplication, notifyMessage } from '@/lib/notify'
import { tooManyRequests } from '@/lib/rateLimit'
import { passedBotCheck } from '@/lib/turnstile'
import type { Application, Message } from '@/payload-types'

/** Two 5 MB documents and the text fields */
const MAX_BODY = 11 * 1024 * 1024

const fail = (status: number, error: string, errors?: Record<string, string>) =>
  Response.json({ error, errors }, { status })

/** Browsers always send Origin with a form post. Another site posting here is refused. */
const fromThisSite = (request: Request) => {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  return Boolean(origin && URL.canParse(origin) && new URL(origin).host === host)
}

async function saveApplication(payload: Payload, data: FormData) {
  const { values } = checkForm('application', data)
  const documents: Partial<Record<(typeof FILE_FIELDS)[number], number>> = {}
  try {
    for (const field of FILE_FIELDS) {
      const file = data.get(field)
      if (!(file instanceof File) || !file.size) continue
      const document = await payload.create({
        collection: 'documents',
        data: {},
        file: {
          data: Buffer.from(await file.arrayBuffer()),
          mimetype: file.type,
          name: file.name,
          size: file.size,
        },
      })
      documents[field] = document.id
    }
    return await payload.create({
      collection: 'applications',
      data: { ...(values as unknown as Application), ...documents, status: 'new' },
    })
  } catch (error) {
    // Do not keep private documents that belong to no application
    for (const id of Object.values(documents)) {
      await payload.delete({ collection: 'documents', id }).catch(() => undefined)
    }
    throw error
  }
}

export async function POST(request: Request, { params }: RouteContext<'/api/forms/[form]'>) {
  const name = (await params).form
  if (!Object.hasOwn(formSchemas, name)) return fail(404, 'err_send')
  const form = name as FormName
  const ip = request.headers.get('x-real-ip')

  if (!fromThisSite(request)) return fail(403, 'err_send')
  const length = Number(request.headers.get('content-length'))
  if (!length || length > MAX_BODY) return fail(413, 'err_file_size')
  if (tooManyRequests(ip ?? 'unknown')) return fail(429, 'err_many')

  let data: FormData
  try {
    data = await request.formData()
  } catch {
    return fail(400, 'err_send')
  }
  // A filled trap means a bot. It is told all went well, so it does not try another way.
  if (data.get(TRAP_FIELD)) return Response.json({ ok: true })

  const { errors, values } = checkForm(form, data)
  if (!values || Object.keys(errors).length) return fail(422, 'fix_errors', errors)

  const payload = await getPayload({ config })
  try {
    if (!(await passedBotCheck(data.get('cf-turnstile-response'), ip))) return fail(400, 'err_robot')

    if (form === 'application') {
      const application = await saveApplication(payload, data)
      const locale = data.get('locale')
      after(() => notifyApplication(payload, application, hasLocale(routing.locales, locale) ? locale : 'ar'))
      return Response.json({ ok: true, reference: application.reference })
    }
    const message = await payload.create({
      collection: 'messages',
      data: { ...(values as unknown as Message), kind: form, handled: false },
      depth: 1,
    })
    after(() => notifyMessage(payload, message))
    return Response.json({ ok: true })
  } catch (error) {
    payload.logger.error({ err: error, msg: `Form "${form}" could not be saved` })
    const badFile = error instanceof Error && error.name === 'ValidationError' && form === 'application'
    return badFile ? fail(422, 'err_file_bad') : fail(500, 'err_send')
  }
}
