import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Icon } from '@/components/Icon'
import { CropChip, PageHead, Picture, ProductCard, ReviewNote, SectionHead } from '@/components/ui'
import { whatsappLink } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import {
  getCropsWithDeficiency,
  getDeficiency,
  getProducts,
  getSettings,
  loaded,
  pageLocale,
  photo,
  publishedSlugs,
  summarize,
} from '@/lib/site'

type Props = PageProps<'/[locale]/deficiencies/[slug]'>

export const generateStaticParams = () => publishedSlugs('deficiencies')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const deficiency = await getDeficiency((await params).slug, locale)
  if (!deficiency) return {}
  const seo = await getTranslations('seo')
  return pageMetadata({
    locale,
    path: `/deficiencies/${deficiency.slug}`,
    title: seo('deficiency', { name: deficiency.title }),
    description: deficiency.symptoms,
    custom: deficiency.meta,
    image: photo(deficiency.image, 'large')?.url,
  })
}

export default async function DeficiencyPage({ params }: Props) {
  const locale = await pageLocale(params)
  const deficiency = await getDeficiency((await params).slug, locale)
  if (!deficiency) notFound()

  const [t, settings, crops, products] = await Promise.all([
    getTranslations('ui'),
    getSettings(locale),
    getCropsWithDeficiency(deficiency.id, locale),
    getProducts(locale),
  ])
  const treatment = loaded(deficiency.products).flatMap((r) => products.find((p) => p.id === r.id) ?? [])
  const picture = photo(deficiency.image, 'large')

  return (
    <>
      <PageHead title={deficiency.title} crumbs={[{ label: t('def_title'), href: '/deficiencies' }]} />
      <section className="sec pt0">
        <div className="wrap">
          <div className="g2 top-aligned">
            <div className="ibox card warn">
              <h2>
                <Icon name="alert" /> {t('symptoms')}
              </h2>
              <p>{deficiency.symptoms}</p>
              {picture && <Picture photo={picture} icon="image" label="" sizes="(max-width: 640px) 92vw, 560px" />}
            </div>
            <div className="ibox card">
              <h2>
                <Icon name="check" /> {t('treatment')}
              </h2>
              {deficiency.treatment && <p className="intro">{deficiency.treatment}</p>}
              <p className="muted intro">{t('def_contact')}</p>
              <a
                className="btn btn-wa"
                href={whatsappLink(settings.whatsapp, `${t('wa_hello')} ${deficiency.title}`)}
                target="_blank"
                rel="noopener"
              >
                <Icon name="wa" /> {t('whatsapp')}
              </a>
            </div>
          </div>
          {crops.length > 0 && (
            <div className="ibox card schedule">
              <h2>
                <Icon name="sprout" /> {t('affected_crops')}
              </h2>
              <div className="crop-chips">
                {crops.map((crop) => (
                  <CropChip key={crop.slug} crop={crop} />
                ))}
              </div>
            </div>
          )}
          {!deficiency.reviewed && <ReviewNote />}
        </div>
      </section>
      {treatment.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title={t('treat_products')} />
            <div className="g4">
              {treatment.map((p) => (
                <ProductCard key={p.slug} product={summarize(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
