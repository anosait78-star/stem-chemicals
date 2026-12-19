import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Icon } from '@/components/Icon'
import { IsoBadge, PageHead, Picture, SectionHead } from '@/components/ui'
import { pageMetadata } from '@/lib/seo'
import { getCertificates, pageLocale, photo } from '@/lib/site'

type Props = PageProps<'/[locale]/quality'>

const STEPS = [
  ['q1', 'flask'],
  ['q2', 'target'],
  ['q3', 'package'],
  ['q4', 'layers'],
] as const

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  const t = await getTranslations('ui')
  return pageMetadata({ locale, path: '/quality', title: seo('quality'), description: t('quality_sub') })
}

export default async function QualityPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, certificates] = await Promise.all([getTranslations('ui'), getCertificates(locale)])

  return (
    <>
      <PageHead title={t('quality_title')} text={t('quality_sub')} />
      <section className="sec">
        <div className="wrap g3">
          {certificates.map((c) => (
            <div className="cert card rv" key={c.code}>
              <IsoBadge code={c.code} />
              <h2>{c.code}</h2>
              <span className="std">
                {c.title} {c.edition && <span className="ltr">— {c.edition}</span>}
              </span>
              <p>{c.description}</p>
              {c.benefit && (
                <div className="for-you">
                  <b>
                    <Icon name="check" /> {t('for_you')}
                  </b>
                  {c.benefit}
                </div>
              )}
              <Picture photo={photo(c.image)} icon="file" label={t('ph_cert')} sizes="(max-width: 640px) 92vw, 360px" />
            </div>
          ))}
        </div>
      </section>
      <section className="sec alt">
        <div className="wrap">
          <SectionHead eyebrow={t('iso_eyebrow')} title={t('qsteps_title')} />
          <div className="g4">
            {STEPS.map(([key, icon]) => (
              <div className="qstep card rv" key={key}>
                <div className="q-ic">
                  <Icon name={icon} />
                </div>
                <h3>{t(key)}</h3>
                <p>{t(`${key}t`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
