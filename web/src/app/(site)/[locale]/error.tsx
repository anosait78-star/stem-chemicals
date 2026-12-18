'use client'

import { useTranslations } from 'next-intl'

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations('ui')
  return (
    <section className="nf">
      <div className="wrap">
        <h1>{t('error_title')}</h1>
        <p className="muted">{t('error_text')}</p>
        <button type="button" className="btn btn-p mt" onClick={reset}>
          {t('retry')}
        </button>
      </div>
    </section>
  )
}
