import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'

import { ProductFinder, ProductGrid } from '@/components/ProductFinder'
import { PageHead } from '@/components/ui'
import { getCrops, getProducts, pageLocale, summarize } from '@/lib/site'

type Props = PageProps<'/[locale]/products'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await pageLocale(params)
  const t = await getTranslations('ui')
  return { title: t('products_title'), description: t('products_sub') }
}

export default async function ProductsPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, products, crops] = await Promise.all([getTranslations('ui'), getProducts(locale), getCrops(locale)])
  const summaries = products.map(summarize)

  return (
    <>
      <PageHead title={t('products_title')} text={t('products_sub')} />
      <section className="sec pt0">
        <div className="wrap shop">
          {/* The full list is in the page itself, for search engines and slow connections */}
          <Suspense
            fallback={
              <>
                <div />
                <ProductGrid products={summaries} />
              </>
            }
          >
            <ProductFinder products={summaries} crops={crops.map(({ slug, name }) => ({ slug, name }))} />
          </Suspense>
        </div>
      </section>
    </>
  )
}
