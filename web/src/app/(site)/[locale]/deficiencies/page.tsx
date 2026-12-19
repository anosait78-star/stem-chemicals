import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Arrow } from '@/components/Icon'
import { PageHead, ReviewNote, vars } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { ELEMENTS } from '@/lib/elements'
import { pageMetadata } from '@/lib/seo'
import { getDeficiencies, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/deficiencies'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  const t = await getTranslations('ui')
  return pageMetadata({ locale, path: '/deficiencies', title: seo('deficiencies'), description: t('def_sub') })
}

export default async function DeficienciesPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, deficiencies] = await Promise.all([getTranslations('ui'), getDeficiencies(locale)])

  return (
    <>
      <PageHead title={t('def_title')} text={t('def_sub')} />
      <section className="sec">
        <div className="wrap g3">
          {deficiencies.map((d) => (
            <Link
              className="def card rv"
              href={`/deficiencies/${d.slug}`}
              style={vars({ '--c': ELEMENTS[d.element].color })}
              key={d.slug}
            >
              <h2 className="el">
                <i>{d.element}</i>
                {d.title}
              </h2>
              <p>{d.symptoms}</p>
              <span className="link">
                {t('details')} <Arrow />
              </span>
            </Link>
          ))}
        </div>
        <div className="wrap">{deficiencies.some((d) => !d.reviewed) && <ReviewNote />}</div>
      </section>
    </>
  )
}
