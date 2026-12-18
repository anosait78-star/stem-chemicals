import { expect, it } from 'vitest'

import ar from '@/i18n/messages/ar.json'
import en from '@/i18n/messages/en.json'

const keys = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  )

it('Arabic and English have the same message keys', () => {
  expect(keys(en).sort()).toEqual(keys(ar).sort())
})
