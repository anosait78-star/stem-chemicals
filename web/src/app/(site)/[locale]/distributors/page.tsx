import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { DistributorList } from '@/components/DistributorList'
import { DistributorBand, PageHead } from '@/components/ui'
import { getDistributors, getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/distributors'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await pageLocale(params)
  const t = await getTranslations('ui')
  return { title: t('nav_distributors'), description: t('dist_sub') }
}

export default async function DistributorsPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, distributors, { stats }] = await Promise.all([
    getTranslations('ui'),
    getDistributors(locale),
    getSettings(locale),
  ])
  // Only what a visitor needs leaves the server
  const list = distributors.flatMap(({ id, name, type, governorate, city, address, phone, whatsapp, location }) =>
    typeof location?.lat === 'number' && typeof location.lng === 'number'
      ? [
          {
            ...{ id, name, type, governorate, city, address, phone },
            whatsapp: whatsapp || phone,
            lat: location.lat,
            lng: location.lng,
          },
        ]
      : [],
  )
  return (
    <>
      <PageHead title={t('nav_distributors')} text={t('dist_sub')} />
      <section className="sec pt0">
        <div className="wrap">
          <DistributorList distributors={list} />
        </div>
      </section>
      <DistributorBand governorates={stats.governorates} />
    </>
  )
}
