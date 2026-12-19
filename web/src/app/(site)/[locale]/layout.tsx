import '../globals.css'
import '../site.css'

import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Analytics } from '@/components/Analytics'
import { SiteHeader } from '@/components/Chrome'
import { Footer } from '@/components/Footer'
import { Icon } from '@/components/Icon'
import { RevealObserver } from '@/components/RevealObserver'
import { direction, routing } from '@/i18n/routing'
import { whatsappLink } from '@/lib/format'
import { buildWithoutDatabase, getSettings } from '@/lib/site'
import { indexable, siteURL } from '@/lib/siteUrl'

// Two parts of the same font. Both load early, because every page mixes Arabic with Latin digits and names.
const arabic = localFont({
  src: '../../../assets/fonts/cairo-arabic-wght-normal.woff2',
  weight: '200 1000',
  variable: '--font-arabic',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC' }],
})
const latin = localFont({
  src: '../../../assets/fonts/cairo-latin-wght-normal.woff2',
  weight: '200 1000',
  variable: '--font-latin',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+02C6, U+02DA, U+02DC, U+2000-200B, U+2010-206F, U+20AC, U+2122, U+2212' }],
})

type Props = { children: ReactNode; params: Promise<{ locale: string }> }

export const generateStaticParams = () => (buildWithoutDatabase ? [] : routing.locales.map((locale) => ({ locale })))

export const viewport: Viewport = { themeColor: '#1F7A3A' }

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'site' })
  const { googleVerification } = await getSettings(locale)

  return {
    metadataBase: new URL(siteURL),
    title: { default: `${t('tagline')} | ${t('name')}`, template: `%s | ${t('name')}` },
    description: t('description'),
    icons: { icon: '/icon.svg?v=3' },
    robots: indexable ? undefined : { index: false, follow: false },
    verification: googleVerification ? { google: googleVerification } : undefined,
  }
}

/** Runs before the first paint, so a saved dark theme does not flash white */
const applySavedTheme = `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const [t, site, settings] = await Promise.all([getTranslations('ui'), getTranslations('site'), getSettings(locale)])
  const whatsapp = whatsappLink(settings.whatsapp, t('wa_hello'))

  return (
    <html lang={locale} dir={direction(locale)} data-theme="light" className={`${arabic.variable} ${latin.variable}`} suppressHydrationWarning>
      <body className="site">
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
        <NextIntlClientProvider>
          <a className="skip-link" href="#content">
            {t('skip')}
          </a>
          <SiteHeader locale={locale} name={site('name')} whatsapp={whatsapp} />
          <main id="content">{children}</main>
          <Footer locale={locale} />
          <a className="wa-float" href={whatsapp} target="_blank" rel="noopener" aria-label={t('whatsapp')}>
            <Icon name="wa" />
          </a>
          <RevealObserver />
          {settings.analyticsId && <Analytics id={settings.analyticsId} />}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
