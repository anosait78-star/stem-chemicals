import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['ar', 'en'],
  defaultLocale: 'ar',
  localePrefix: 'always',
  // Arabic is the default for everyone; visitors switch language themselves.
  localeDetection: false,
})

export type Locale = (typeof routing.locales)[number]

export const direction = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr')
