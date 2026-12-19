import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Arrow, Icon } from '@/components/Icon'
import { NutrientChip, PageHead, ReviewNote, vars } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/lib/seo'
import { getCrops, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/crops'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  const t = await getTranslations('ui')
  return pageMetadata({ locale, path: '/crops', title: seo('crops'), description: t('crops_sub') })
}

export default async function CropsPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, crops] = await Promise.all([getTranslations('ui'), getCrops(locale)])

  return (
    <>
      <PageHead title={t('crops_title')} text={t('crops_sub')} />
      <section className="sec">
        <div className="wrap g3">
          {crops.map((crop) => (
            <Link
              className="crop-card card rv"
              href={`/crops/${crop.slug}`}
              style={vars({ '--cc': crop.color })}
              key={crop.slug}
            >
              <div className="top">
                <span className="crop-ic">
                  <Icon name={crop.icon} />
                </span>
                <div>
                  <h2>{crop.name}</h2>
                  <small className="muted">{crop.season}</small>
                </div>
              </div>
              <p>{crop.intro}</p>
              <div className="nuts">
                {crop.needs
                  ?.filter((n) => n.level === '3')
                  .map((n) => <NutrientChip key={n.element} element={n.element} />)}
              </div>
              <span className="link">
                {t('see_program')} <Arrow />
              </span>
            </Link>
          ))}
        </div>
        <div className="wrap">
          <div className="center mt">
            <Link className="btn btn-o" href="/deficiencies">
              <Icon name="alert" /> {t('all_deficiencies')}
            </Link>
          </div>
          {crops.some((crop) => !crop.reviewed) && <ReviewNote />}
        </div>
      </section>
    </>
  )
}
