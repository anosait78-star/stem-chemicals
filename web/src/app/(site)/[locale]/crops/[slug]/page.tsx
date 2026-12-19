import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Arrow, Icon } from '@/components/Icon'
import { PageHead, ProductCard, ReviewNote, SectionHead, vars } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { ELEMENTS } from '@/lib/elements'
import { optionLabel, stages } from '@/lib/options'
import { pageMetadata } from '@/lib/seo'
import { getCrop, getProducts, loaded, pageLocale, photo, publishedSlugs, summarize } from '@/lib/site'

type Props = PageProps<'/[locale]/crops/[slug]'>

const STAGE_ICONS = { planting: 'sprout', growth: 'leaf', flowering: 'sun', fruiting: 'package' } as const

export const generateStaticParams = () => publishedSlugs('crops')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const crop = await getCrop((await params).slug, locale)
  if (!crop) return {}
  const seo = await getTranslations('seo')
  return pageMetadata({
    locale,
    path: `/crops/${crop.slug}`,
    title: seo('crop', { name: crop.name }),
    description: seo('crop_text', { name: crop.name, intro: crop.intro }),
    custom: crop.meta,
    image: photo(crop.image, 'large')?.url,
  })
}

export default async function CropPage({ params }: Props) {
  const locale = await pageLocale(params)
  const crop = await getCrop((await params).slug, locale)
  if (!crop) notFound()

  const [t, products] = await Promise.all([getTranslations('ui'), getProducts(locale)])
  const recommended = loaded(crop.products).flatMap((r) => products.find((p) => p.id === r.id) ?? [])
  const deficiencies = loaded(crop.deficiencies)
  const finder = `/products?crop=${crop.slug}`

  return (
    <>
      <PageHead title={crop.name} crumbs={[{ label: t('nav_crops'), href: '/crops' }]}>
        <div className="crop-hero">
          <span className="crop-ic">
            <Icon name={crop.icon} />
          </span>
          <div>
            <h1>{t('crop_h1', { name: crop.name })}</h1>
            <p>{crop.season}</p>
          </div>
        </div>
      </PageHead>
      <section className="sec pt0">
        <div className="wrap">
          <div className="g2 top-aligned">
            <div className="ibox card">
              <h2>
                <Icon name="flask" /> {t('needs')}
              </h2>
              <p className="muted intro">{crop.intro}</p>
              <div className="needs">
                {crop.needs?.map(({ element, level }) => (
                  <div className="need" key={element}>
                    <span>
                      {ELEMENTS[element][locale]} <span className="ltr muted">({ELEMENTS[element].symbol})</span>
                    </span>
                    <div className="bar">
                      <i style={vars({ '--c': ELEMENTS[element].color, '--w': `${Number(level) * 33.3}%` })} />
                    </div>
                    <small>{t(`lvl${level}`)}</small>
                  </div>
                ))}
              </div>
            </div>
            {deficiencies.length > 0 && (
              <div className="ibox card">
                <h2>
                  <Icon name="alert" /> {t('deficiency')}
                </h2>
                <div className="g2 defs">
                  {deficiencies.map((d) => {
                    // The product recommended for this crop, if one of them treats it
                    const options = loaded(d.products)
                    const fix = options.find((p) => recommended.some((r) => r.id === p.id)) ?? options[0]
                    return (
                      <div className="def" key={d.slug} style={vars({ '--c': ELEMENTS[d.element].color })}>
                        <Link className="el" href={`/deficiencies/${d.slug}`}>
                          <i>{d.element}</i>
                          {d.title}
                        </Link>
                        <p>{d.symptoms}</p>
                        {fix && (
                          <Link href={`/products/${fix.slug}`}>
                            {t('fix_with')} {fix.name}
                          </Link>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {crop.schedule && crop.schedule.length > 0 && (
            <div className="ibox card schedule">
              <h2>
                <Icon name="calendar" /> {t('schedule')}
              </h2>
              <table className="sched">
                <thead>
                  <tr>
                    <th>{t('stage')}</th>
                    <th>{t('what_do')}</th>
                    <th>{t('sugg_prod')}</th>
                  </tr>
                </thead>
                <tbody>
                  {crop.schedule.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="st">
                          <i>
                            <Icon name={STAGE_ICONS[row.stage]} />
                          </i>
                          {row.title || optionLabel(stages, row.stage, locale)}
                        </div>
                      </td>
                      <td>{row.instructions}</td>
                      <td>
                        <div className="prods">
                          {loaded(row.products).map((p) => (
                            <Link key={p.slug} href={`/products/${p.slug}`}>
                              {p.name}
                            </Link>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pd-actions centered">
            <Link className="btn btn-p btn-lg" href="/distributors">
              <Icon name="pin" /> {t('find_dist')}
            </Link>
            <Link className="btn btn-o btn-lg" href={finder}>
              <Icon name="filter" /> {t('crop_products')}
            </Link>
          </div>
          {!crop.reviewed && <ReviewNote />}
        </div>
      </section>
      {recommended.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title={t('suggested')} />
            <div className="g4">
              {recommended.slice(0, 4).map((p) => (
                <ProductCard key={p.slug} product={summarize(p)} />
              ))}
            </div>
            <div className="center mt">
              <Link className="btn btn-o" href={finder}>
                {t('crop_products')} <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
