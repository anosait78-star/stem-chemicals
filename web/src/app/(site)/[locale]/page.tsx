import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

// Phase 1 page: proves the brand, font and languages work. Phase 3 replaces it.
export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations()
  const other: Locale = locale === 'ar' ? 'en' : 'ar'

  return (
    <div className="@container flex min-h-dvh flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 @2xl:px-6">
          <Image src="/brand/logo-light.png" alt={t('site.name')} width={507} height={318} priority className="h-12 w-auto" />
          <Link href="/" locale={other} lang={other} className="rounded-xl border border-border px-4 py-2 font-bold hover:border-primary">
            {t('nav.switchLanguage')}
          </Link>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-linear-to-br from-primary-dark to-primary px-4 py-20 text-center text-white">
        <Image src="/brand/logo-dark.png" alt="" width={507} height={318} priority className="w-64 @2xl:w-80" />
        <h1 className="max-w-3xl text-3xl leading-snug font-extrabold @2xl:text-5xl">{t('site.tagline')}</h1>
        <p className="rounded-full bg-secondary px-5 py-1.5 font-bold text-[#231a05]">{t('home.status')}</p>
      </main>
    </div>
  )
}
