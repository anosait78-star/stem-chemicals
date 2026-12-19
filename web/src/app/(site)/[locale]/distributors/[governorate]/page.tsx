import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { DistributorExplorer } from '@/components/DistributorExplorer'
import { Icon } from '@/components/Icon'
import { JsonLd } from '@/components/JsonLd'
import { PageHead } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { distributorSummaries } from '@/lib/distributors'
import { governorates, optionLabel } from '@/lib/options'
import { pageMetadata } from '@/lib/seo'
import { buildWithoutDatabase, getDistributors, pageLocale } from '@/lib/site'
import { stores } from '@/lib/structuredData'

type Props = PageProps<'/[locale]/distributors/[governorate]'>

export async function generateStaticParams() {
  if (buildWithoutDatabase) return []
  const used = new Set((await getDistributors('ar')).map((d) => d.governorate))
  return [...used].map((governorate) => ({ governorate }))
}

/** A governorate has a page only while it has a visible distributor, so there are never empty pages */
async function load(locale: Locale, governorate: string) {
  const distributors = (await distributorSummaries(locale)).filter((d) => d.governorate === governorate)
  if (!distributors.length) return null
  const t = await getTranslations('ui')
  const name = optionLabel(governorates, governorate, locale)
  return {
    distributors,
    title: t('gov_dist_title', { name }),
    text: t('gov_dist_sub', { name, count: distributors.length }),
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const { governorate } = await params
  const page = await load(locale, governorate)
  if (!page) return {}
  return pageMetadata({ locale, path: `/distributors/${governorate}`, title: page.title, description: page.text })
}

export default async function GovernoratePage({ params }: Props) {
  const locale = await pageLocale(params)
  const page = await load(locale, (await params).governorate)
  if (!page) notFound()
  const t = await getTranslations('ui')

  return (
    <>
      <JsonLd data={stores(page.distributors, locale)} />
      <PageHead
        title={page.title}
        text={page.text}
        crumbs={[{ label: t('nav_distributors'), href: '/distributors' }]}
      />
      <section className="sec pt0">
        <div className="wrap">
          <DistributorExplorer distributors={page.distributors} showGovernorates={false} />
          <div className="center mt">
            <Link className="btn btn-o" href="/distributors">
              <Icon name="map" /> {t('all_dist')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
