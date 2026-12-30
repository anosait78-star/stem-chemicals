const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const toLatinDigits = (input: string) => input.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))

/** Arabic digits to 0-9, then 01XXXXXXXXX. Returns null if it is not an Egyptian mobile. */
export function normalizeEgyptianMobile(input: string): string | null {
  const digits = toLatinDigits(input).replace(/[\s()+-]/g, '')
  const match = /^(?:0020|20)?0?(1[0125]\d{8})$/.exec(digits)
  return match ? `0${match[1]}` : null
}

/** The form WhatsApp links need: country code and digits only. Egyptian mobiles may be typed the usual way. */
export function whatsappNumber(input: string): string {
  const mobile = normalizeEgyptianMobile(input)
  if (mobile) return `20${mobile.slice(1)}`
  return toLatinDigits(input)
    .replace(/[\s()+-]/g, '')
    .replace(/^00/, '')
}
