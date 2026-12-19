import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { PostCard } from '@/components/PostCard'
import { PageHead } from '@/components/ui'
import { pageMetadata } from '@/lib/seo'
import { getPosts, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/news'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  const t = await getTranslations('ui')
  return pageMetadata({ locale, path: '/news', title: seo('news'), description: t('news_sub') })
}

export default async function NewsPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, posts] = await Promise.all([getTranslations('ui'), getPosts(locale)])
  return (
    <>
      <PageHead title={t('nav_news')} text={t('news_sub')} />
      <section className="sec">
        <div className="wrap">
          {posts.length > 0 ? (
            <div className="g3">
              {posts.map((post) => (
                <PostCard key={post.slug} post={post} locale={locale} />
              ))}
            </div>
          ) : (
            <p className="center muted">{t('no_news')}</p>
          )}
        </div>
      </section>
    </>
  )
}
