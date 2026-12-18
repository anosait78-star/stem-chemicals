import '@fontsource-variable/cairo'
import '../globals.css'
import '../site.css'

import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { SiteHeader } from '@/components/Chrome'
import { Footer } from '@/components/Footer'
import { Icon } from '@/components/Icon'
import { RevealObserver } from '@/components/RevealObserver'
import { direction, routing } from '@/i18n/routing'
import { whatsappLink } from '@/lib/format'
import { getSettings } from '@/lib/site'

type Props = { children: ReactNode; params: Promise<{ locale: string }> }

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export const viewport: Viewport = { themeColor: '#1F7A3A' }

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'site' })

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:30000'),
    title: { default: `${t('tagline')} | ${t('name')}`, template: `%s | ${t('name')}` },
    description: t('description'),
    icons: { icon: '/icon.svg' },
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
    <html lang={locale} dir={direction(locale)} data-theme="light" suppressHydrationWarning>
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
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
