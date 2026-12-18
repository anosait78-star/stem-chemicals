import { describe, expect, it } from 'vitest'

import ar from '@/i18n/messages/ar.json'
import { checkForm, MAX_FILE_BYTES } from '@/lib/forms'
import { tooManyRequests } from '@/lib/rateLimit'

const form = (values: Record<string, string | File>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const good = {
  fullName: 'محمد أحمد',
  company: 'النور',
  type: 'agent',
  governorate: 'gharbia',
  city: 'طنطا',
  address: 'شارع البحر بجوار البنك',
  mobile: '٠١٠١٢٣٤٥٦٧٨',
}

describe('application rules', () => {
  it('asks for exactly the required fields', () => {
    const { errors } = checkForm('application', new FormData())
    expect(Object.keys(errors).sort()).toEqual(Object.keys(good).sort())
  })

  it('cleans the values and leaves empty optional ones out', () => {
    const { errors, values } = checkForm('application', form({ ...good, monthlyTons: '٢٫٥', email: ' ' }))
    expect(errors).toEqual({})
    expect(values).toMatchObject({ mobile: '01012345678', monthlyTons: 2.5, products: [] })
    expect(values?.email).toBeUndefined()
  })

  it.each([
    ['fullName', 'ab', 'err_name_short'],
    ['fullName', 'http://spam', 'err_name_chars'],
    ['mobile', '01812345678', 'err_mobile'],
    ['governorate', 'atlantis', 'err_choose'],
    ['type', 'admin', 'err_type'],
    ['address', 'abc', 'err_addr_short'],
    ['email', 'bad@', 'err_email'],
    ['yearsOfExperience', '81', 'err_num'],
    ['monthlyTons', '-5', 'err_num'],
    ['monthlyTons', 'كتير', 'err_num'],
    ['notes', 'x'.repeat(2001), 'err_long'],
  ])('%s refuses %s', (field, value, error) => {
    expect(checkForm('application', form({ ...good, [field]: value })).errors).toEqual({ [field]: error })
  })

  it('refuses wrong and oversized files', () => {
    const exe = new File(['MZ'], 'a.exe', { type: 'application/x-msdownload' })
    const huge = new File([new Uint8Array(MAX_FILE_BYTES + 1)], 'a.pdf', { type: 'application/pdf' })
    expect(checkForm('application', form({ ...good, taxCard: exe })).errors).toEqual({ taxCard: 'err_file_type' })
    expect(checkForm('application', form({ ...good, taxCard: huge })).errors).toEqual({ taxCard: 'err_file_size' })
  })
})

it('every error has a text', () => {
  const source = [
    ...Object.values(checkForm('application', new FormData()).errors),
    ...Object.values(checkForm('contact', new FormData()).errors),
    ...Object.values(checkForm('quote', new FormData()).errors),
  ]
  for (const key of source) expect(ar.ui, key).toHaveProperty(key)
})

it('stops an address after 10 tries, and lets it back in later', () => {
  const now = Date.now()
  const tries = Array.from({ length: 11 }, () => tooManyRequests('a', now))
  expect(tries.filter(Boolean)).toHaveLength(1)
  expect(tooManyRequests('b', now)).toBe(false)
  expect(tooManyRequests('a', now + 11 * 60 * 1000)).toBe(false)
})
