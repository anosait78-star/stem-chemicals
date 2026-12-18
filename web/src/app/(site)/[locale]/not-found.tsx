import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'

export default function NotFound() {
  const t = useTranslations('ui')
  return (
    <section className="nf">
      <div className="wrap">
        <b>404</b>
        <h1>{t('nf_title')}</h1>
        <p className="muted">{t('nf_text')}</p>
        <Link className="btn btn-p mt" href="/">
          {t('back_home')}
        </Link>
      </div>
    </section>
  )
}
