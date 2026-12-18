import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { formatDate } from '@/lib/format'
import { photo } from '@/lib/site'
import type { Post } from '@/payload-types'

import { Arrow, Icon } from './Icon'
import { Picture } from './ui'

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const t = useTranslations('ui')
  return (
    <article className="news card rv">
      <Picture photo={photo(post.image)} icon="news" label={t('ph_news')} sizes="(max-width: 640px) 92vw, 380px" />
      <div className="news-b">
        <div className="meta">
          <span>
            <Icon name="calendar" /> {formatDate(post.publishedAt || post.createdAt, locale)}
          </span>
          <span className="badge b-s">{t(`kind_${post.kind}`)}</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <Link href={`/news/${post.slug}`} className="link" aria-label={`${t('read_more')}: ${post.title}`}>
          {t('read_more')} <Arrow />
        </Link>
      </div>
    </article>
  )
}
