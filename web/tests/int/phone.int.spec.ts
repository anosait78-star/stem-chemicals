import { expect, it } from 'vitest'

import { normalizeEgyptianMobile } from '@/lib/phone'

it.each([
  ['01012345678', '01012345678'],
  ['٠١٠١٢٣٤٥٦٧٨', '01012345678'],
  ['+20 101 234 5678', '01012345678'],
  ['00201512345678', '01512345678'],
  ['01812345678', null],
  ['0101234567', null],
  ['010123456789', null],
  ['', null],
])('%s becomes %s', (input, expected) => {
  expect(normalizeEgyptianMobile(input)).toBe(expected)
})
