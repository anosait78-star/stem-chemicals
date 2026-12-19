import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Icon } from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { pageMetadata } from '@/lib/seo'
import { pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/privacy'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const t = await getTranslations('privacy')
  return pageMetadata({ locale, path: '/privacy', title: t('title'), description: t('intro') })
}

export default async function PrivacyPage({ params }: Props) {
  await pageLocale(params)
  const t = await getTranslations('privacy')
  return (
    <>
      <PageHead title={t('title')} text={t('intro')} />
      <section className="sec">
        <div className="wrap prose">
          {(['collect', 'use', 'access', 'analytics', 'rights'] as const).map((key) => (
            <div key={key}>
              <h2>{t(`sections.${key}.title`)}</h2>
              <p>{t(`sections.${key}.text`)}</p>
            </div>
          ))}
          <div className="note" role="note">
            <Icon name="alert" />
            <span>{t('draft')}</span>
          </div>
        </div>
      </section>
    </>
  )
}
