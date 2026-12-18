import type { Locale } from '@/i18n/routing'

export const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value)

export const formatDate = (value: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Cairo',
  }).format(new Date(value))

export const phoneLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

export const whatsappLink = (number: string, text?: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Local Egyptian number to the international form WhatsApp needs */
export const toInternational = (phone: string) => `20${phone.replace(/\D/g, '').replace(/^(0020|20)?0?/, '')}`

export const mapsDirections = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

export const mapsPlace = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
