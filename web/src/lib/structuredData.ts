import type { DistributorSummary } from '@/components/DistributorExplorer'
import type { Locale } from '@/i18n/routing'
import type { Post, SiteSetting } from '@/payload-types'

import { toInternational } from './format'
import { governorates, optionLabel } from './options'
import { absolute, siteURL } from './siteUrl'

const organizationId = `${siteURL}/#organization`

export function organization(settings: SiteSetting, name: string, otherName: string, description: string) {
  const { address, location, social, stats } = settings
  return {
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name,
        alternateName: otherName,
        description,
        url: siteURL,
        logo: absolute('/brand/logo-light.png'),
        foundingDate: String(stats.founded),
        email: settings.email,
        telephone: settings.phone,
        ...(settings.taxNumber ? { taxID: settings.taxNumber } : {}),
        address: { '@type': 'PostalAddress', streetAddress: address, addressCountry: 'EG' },
        ...(location?.lat && location.lng
          ? { location: { '@type': 'Place', geo: { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng } } }
          : {}),
        sameAs: Object.values(social ?? {}).filter(Boolean),
      },
      { '@type': 'WebSite', '@id': `${siteURL}/#website`, name, alternateName: otherName, url: siteURL, publisher: { '@id': organizationId } },
    ],
  }
}

export const breadcrumbs = (locale: Locale, items: { label: string; href?: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(({ label, href }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: label,
    ...(href ? { item: absolute(`/${locale}${href === '/' ? '' : href}`) } : {}),
  })),
})

export const article = (post: Post, locale: Locale, image: string | null, name: string) => ({
  '@type': post.kind === 'news' ? 'NewsArticle' : 'Article',
  headline: post.title,
  description: post.excerpt,
  image: [absolute(image ?? `/og-${locale}.jpg?v=3`)],
  datePublished: post.publishedAt || post.createdAt,
  dateModified: post.updatedAt,
  inLanguage: locale,
  mainEntityOfPage: absolute(`/${locale}/news/${post.slug}`),
  author: { '@type': 'Organization', '@id': organizationId, name, url: siteURL },
  publisher: { '@type': 'Organization', '@id': organizationId, name, logo: absolute('/brand/logo-light.png') },
})

export const stores = (distributors: DistributorSummary[], locale: Locale) => ({
  '@graph': distributors.map((d) => ({
    '@type': 'Store',
    name: d.name,
    image: absolute(`/og-${locale}.jpg?v=3`),
    telephone: `+${toInternational(d.phone)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: d.address,
      addressLocality: d.city,
      addressRegion: optionLabel(governorates, d.governorate, locale),
      addressCountry: 'EG',
    },
    geo: { '@type': 'GeoCoordinates', latitude: d.lat, longitude: d.lng },
  })),
})
