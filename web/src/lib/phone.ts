const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Arabic digits to 0-9, then 01XXXXXXXXX. Returns null if it is not an Egyptian mobile. */
export function normalizeEgyptianMobile(input: string): string | null {
  const digits = input
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[\s()+-]/g, '')
  const match = /^(?:0020|20)?0?(1[0125]\d{8})$/.exec(digits)
  return match ? `0${match[1]}` : null
}
