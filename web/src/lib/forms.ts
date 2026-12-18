import { z } from 'zod'

import { distributorTypes, governorates } from './options'
import { normalizeEgyptianMobile, toLatinDigits } from './phone'

/**
 * The rules for every public form. The browser uses them while the visitor types and the server
 * uses them again on arrival. Each message is a key in src/i18n/messages.
 */
const required = (max: number) => z.string().trim().min(1, 'err_req').max(max, 'err_long')

const optional = <T extends z.ZodType>(schema: T) =>
  z
    .string()
    .transform((value) => value.trim() || undefined)
    .pipe(schema.optional() as unknown as z.ZodType<z.output<T> | undefined, string | undefined>)

const choice = (options: { value: string }[], message: string) =>
  z.enum(options.map((o) => o.value) as [string, ...string[]], { error: message })

const number = (min: number, max: number) =>
  optional(
    z
      .string()
      .transform((value) => Number(toLatinDigits(value).replace('٫', '.')))
      .pipe(z.number({ error: 'err_num' }).min(min, 'err_num').max(max, 'err_num')),
  )

const personName = required(120)
  .min(3, 'err_name_short')
  .regex(/^[\p{L}\p{M}\s.'-]+$/u, 'err_name_chars')

const mobile = required(30).transform((value, ctx) => {
  const normalized = normalizeEgyptianMobile(value)
  if (!normalized) ctx.addIssue({ code: 'custom', message: 'err_mobile' })
  return normalized ?? value
})

const email = optional(z.email('err_email').max(200, 'err_long'))
const ids = z.array(z.coerce.number().int().positive()).max(50)

export const formSchemas = {
  application: z.object({
    fullName: personName,
    company: required(160).min(2, 'err_too_short'),
    type: choice(distributorTypes, 'err_type'),
    governorate: choice(governorates, 'err_choose'),
    city: required(120),
    address: required(300).min(6, 'err_addr_short'),
    mobile,
    email,
    yearsOfExperience: number(0, 80),
    monthlyTons: number(0, 100_000),
    hasWarehouse: optional(z.enum(['yes', 'no'])),
    products: ids,
    notes: optional(z.string().max(2000, 'err_long')),
  }),
  contact: z.object({
    name: personName,
    mobile,
    email,
    subject: required(120),
    message: required(5000).min(10, 'err_msg_short'),
  }),
  quote: z.object({
    name: personName,
    mobile,
    email,
    product: z.coerce.number({ error: 'err_choose' }).int().positive('err_choose'),
    tons: number(0.01, 100_000),
    governorate: optional(choice(governorates, 'err_choose')),
    message: optional(z.string().max(5000, 'err_long')),
  }),
} as const

export type FormName = keyof typeof formSchemas
export type FormErrors = Record<string, string>

export const FILE_FIELDS = ['commercialRegister', 'taxCard'] as const
export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

/** Hidden from people. Only bots fill it in. */
export const TRAP_FIELD = 'website'

const fileError = (file: FormDataEntryValue | null) => {
  if (!(file instanceof File) || !file.size) return null
  if (!FILE_TYPES.includes(file.type)) return 'err_file_type'
  return file.size > MAX_FILE_BYTES ? 'err_file_size' : null
}

/** Checks a whole form. `errors` has one message key per field. */
export function checkForm<N extends FormName>(name: N, data: FormData) {
  const schema = formSchemas[name]
  const values = Object.fromEntries(
    Object.keys(schema.shape).map((key) => [
      key,
      key === 'products' ? data.getAll(key) : String(data.get(key) ?? ''),
    ]),
  )
  const result = schema.safeParse(values)
  const errors: FormErrors = {}
  for (const issue of result.error?.issues ?? []) errors[String(issue.path[0])] ??= issue.message
  if (name === 'application') {
    for (const field of FILE_FIELDS) {
      const error = fileError(data.get(field))
      if (error) errors[field] = error
    }
  }
  return { errors, values: result.data as z.output<(typeof formSchemas)[N]> | undefined }
}
