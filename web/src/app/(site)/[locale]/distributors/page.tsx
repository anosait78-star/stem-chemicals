import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { DistributorExplorer } from '@/components/DistributorExplorer'
import { DistributorBand, PageHead, SectionHead } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { distributorSummaries } from '@/lib/distributors'
import { governorates } from '@/lib/options'
import { pageMetadata } from '@/lib/seo'
import { getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/distributors'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  return pageMetadata({ locale, path: '/distributors', title: seo('distributors'), description: seo('distributors_text') })
}

export default async function DistributorsPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, distributors, { stats }] = await Promise.all([
    getTranslations('ui'),
    distributorSummaries(locale),
    getSettings(locale),
  ])
  const covered = governorates.flatMap((g) => {
    const count = distributors.filter((d) => d.governorate === g.value).length
    return count ? [{ slug: g.value, name: g.label[locale], count }] : []
  })

  return (
    <>
      <PageHead title={t('dist_title')} text={t('dist_sub')} />
      <section className="sec pt0">
        <div className="wrap">
          <DistributorExplorer distributors={distributors} />
        </div>
      </section>
      {covered.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title={t('by_gov')} />
            <div className="crop-chips centered">
              {covered.map(({ slug, name, count }) => (
                <Link className="gov-chip" href={`/distributors/${slug}`} key={slug}>
                  {name} <span className="badge b-p">{count}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <DistributorBand governorates={stats.governorates} />
    </>
  )
}
