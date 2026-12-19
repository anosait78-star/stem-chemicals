import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/routing'

import { absolute } from './siteUrl'

/** Google cuts descriptions around here. Better to end on a whole word. */
const DESCRIPTION_LENGTH = 160

const shorten = (text: string) => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= DESCRIPTION_LENGTH) return clean
  return `${clean.slice(0, DESCRIPTION_LENGTH).replace(/\s+\S*$/, '')}…`
}

type Page = {
  locale: Locale
  /** Without the language, such as `/products/urea-46`. The home page is an empty string. */
  path: string
  title: string
  description: string
  /** Title and description typed in the panel win over the automatic ones */
  custom?: { title?: string | null; description?: string | null } | null
  image?: string | null
  article?: { published: string; modified: string }
}

/** The same address in every language, so Google shows each visitor the right one */
export const languageLinks = (path: string) => ({
  ar: absolute(`/ar${path}`),
  en: absolute(`/en${path}`),
  'x-default': absolute(`/ar${path}`),
})

export async function pageMetadata({ locale, path, title, description, custom, image, article }: Page): Promise<Metadata> {
  const site = await getTranslations({ locale, namespace: 'site' })
  const url = absolute(`/${locale}${path}`)
  const fullTitle = custom?.title || `${title} | ${site('name')}`
  const summary = shorten(custom?.description || description)
  const picture = image ? { url: absolute(image) } : { url: absolute(`/og-${locale}.jpg?v=2`), width: 1200, height: 630 }

  return {
    title: { absolute: fullTitle },
    description: summary,
    alternates: { canonical: url, languages: languageLinks(path) },
    openGraph: {
      ...(article
        ? { type: 'article', publishedTime: article.published, modifiedTime: article.modified }
        : { type: 'website' }),
      title: custom?.title || title,
      description: summary,
      url,
      siteName: site('name'),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: locale === 'ar' ? 'en_US' : 'ar_EG',
      images: [picture],
    },
    twitter: { card: 'summary_large_image' },
  }
}
