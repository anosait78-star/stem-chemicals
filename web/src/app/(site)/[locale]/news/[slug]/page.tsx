import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Icon } from '@/components/Icon'
import { PageHead, Picture, ProductCard, SectionHead } from '@/components/ui'
import { formatDate } from '@/lib/format'
import { getPost, getProducts, loaded, pageLocale, photo, publishedSlugs, summarize } from '@/lib/site'

type Props = PageProps<'/[locale]/news/[slug]'>

export const generateStaticParams = () => publishedSlugs('posts')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const post = await getPost((await params).slug, locale)
  if (!post) return {}
  return { title: post.meta?.title || post.title, description: post.meta?.description || post.excerpt }
}

export default async function PostPage({ params }: Props) {
  const locale = await pageLocale(params)
  const post = await getPost((await params).slug, locale)
  if (!post) notFound()

  const [t, products] = await Promise.all([getTranslations('ui'), getProducts(locale)])
  const related = loaded(post.products).flatMap((r) => products.find((p) => p.id === r.id) ?? [])
  const picture = photo(post.image, 'large')
  const date = post.publishedAt || post.createdAt

  return (
    <article>
      <PageHead
        title={post.title}
        crumbs={[{ label: t('nav_news'), href: '/news' }]}
        text={
          <>
            <Icon name="calendar" /> <time dateTime={date}>{formatDate(date, locale)}</time> · {t(`kind_${post.kind}`)}
          </>
        }
      />
      <section className="sec">
        <div className="wrap">
          {picture && (
            <div className="prose news">
              <Picture photo={picture} icon="news" label="" sizes="(max-width: 800px) 92vw, 760px" priority />
            </div>
          )}
          <RichText className="prose" data={post.content} />
        </div>
      </section>
      {related.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title={t('suggested')} />
            <div className="g4">
              {related.map((p) => (
                <ProductCard key={p.slug} product={summarize(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
