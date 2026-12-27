import { Link } from '@payloadcms/ui'
import type { CollectionSlug, ServerProps, Where } from 'payload'

import { hasRole } from '@/access'
import { Icon } from '@/components/Icon'
import { applicationStatuses, governorates, optionLabel } from '@/lib/options'
import type { User } from '@/payload-types'

import { type Lang, langOf, sections } from './sections'

const text = {
  ar: {
    morning: 'صباح الخير', evening: 'مساء الخير',
    todo: 'محتاج منك', clear: 'مفيش حاجة مستنياك', clearHint: 'أول ما يوصل طلب أو رسالة جديدة هتلاقيها هنا.',
    latest: 'آخر الطلبات والرسايل', none: 'لسه مفيش طلبات', noneHint: 'طلبات الموزعين والرسايل اللي بتيجي من الموقع بتظهر هنا.',
    content: 'أقسام اللوحة', published: 'منشور', draft: 'مسودة', add: 'إضافة', open: 'فتح',
    application: 'طلب موزع', quote: 'عرض سعر', contact: 'رسالة', handled: 'تم الرد', waiting: 'مستني رد',
    applications: 'طلبات موزعين جديدة', messages: 'رسايل مستنية رد', drafts: 'مقالات مسودة مستنية النشر', myDrafts: 'مقالات لسه مسودة',
    hidden: 'موزعين لسه مش ظاهرين على الخريطة', demo: 'منتجات ببيانات تجريبية', demoDistributors: 'موزعين ببيانات تجريبية',
    photos: 'منتجات منشورة من غير صورة', reviews: 'محاصيل محتاجة مراجعة مهندس زراعي',
  },
  en: {
    morning: 'Good morning', evening: 'Good evening',
    todo: 'Needs you', clear: 'Nothing is waiting', clearHint: 'New requests and messages will show up here.',
    latest: 'Latest requests and messages', none: 'No requests yet', noneHint: 'Distributor requests and messages from the site appear here.',
    content: 'Sections', published: 'published', draft: 'draft', add: 'Add', open: 'Open',
    application: 'Distributor request', quote: 'Quote', contact: 'Message', handled: 'Handled', waiting: 'Waiting',
    applications: 'New distributor requests', messages: 'Messages waiting for a reply', drafts: 'Draft posts waiting to be published', myDrafts: 'Posts still in draft',
    hidden: 'Distributors not on the map yet', demo: 'Products with demo data', demoDistributors: 'Distributors with demo data',
    photos: 'Published products without a photo', reviews: 'Crops that need an agronomist review',
  },
} satisfies Record<Lang, Record<string, string>>

type Task = { slug: CollectionSlug; label: string; where: Record<string, [string, string]> }

const withDrafts = ['products', 'crops', 'deficiencies', 'posts']

/** `where` in the shape the list page reads from its address */
const filter = (slug: string, where: Record<string, [string, string]>) =>
  `/collections/${slug}?${Object.entries(where)
    .map(([field, [operator, value]], i) => `where[or][0][and][${i}][${field}][${operator}]=${value}`)
    .join('&')}`

export async function Dashboard({ i18n, payload, permissions, user: given, visibleEntities }: ServerProps) {
  const user = given as User
  const lang = langOf(i18n.language)
  const t = text[lang]
  const { admin } = payload.config.routes
  const dates = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
  const now = new Date()
  const hour = Number(new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Cairo' }).format(now))
  const today = new Intl.DateTimeFormat(dates, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Cairo' }).format(now)
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en')

  const sees = (slug: string) => Boolean(visibleEntities?.collections.includes(slug as CollectionSlug))
  const mayAdd = (slug: string) => Boolean(permissions?.collections?.[slug as CollectionSlug]?.create)
  const isAdmin = hasRole(user, 'admin')
  const isSales = hasRole(user, 'admin', 'sales')
  const writes = hasRole(user, 'admin', 'agronomist')

  // Everything below is read as this user, so nobody sees a number they may not open
  const count = async (collection: CollectionSlug, where?: Where) =>
    (await payload.count({ collection, where, overrideAccess: false, user })).totalDocs

  // The lists show the newest version of each page, so a task counts the same way
  const countNewest = async (collection: CollectionSlug, where: Where) =>
    (await payload.find({ collection, where, draft: true, limit: 1, depth: 0, overrideAccess: false, user })).totalDocs

  const possible: (Task | false)[] = [
    isSales && { slug: 'applications', label: t.applications, where: { status: ['equals', 'new'] } },
    isSales && { slug: 'messages', label: t.messages, where: { handled: ['not_equals', 'true'] } },
    isSales && { slug: 'distributors', label: t.hidden, where: { visible: ['not_equals', 'true'] } },
    writes && { slug: 'posts', label: isAdmin ? t.drafts : t.myDrafts, where: { _status: ['equals', 'draft'] } },
    writes && { slug: 'crops', label: t.reviews, where: { reviewed: ['not_equals', 'true'] } },
    isAdmin && { slug: 'products', label: t.demo, where: { demo: ['equals', 'true'] } },
    isAdmin && { slug: 'products', label: t.photos, where: { _status: ['equals', 'published'], image: ['exists', 'false'] } },
    isAdmin && { slug: 'distributors', label: t.demoDistributors, where: { demo: ['equals', 'true'] } },
  ]
  const todo = possible.filter((task) => task !== false)

  const asWhere = (where: Record<string, [string, string]>): Where =>
    Object.fromEntries(
      Object.entries(where).map(([field, [operator, value]]) => [
        field,
        { [operator]: value === 'true' ? true : value === 'false' ? false : value },
      ]),
    )

  const shown = payload.config.collections.filter(({ slug }) => sees(slug) && sections[slug])
  const recent = { limit: 6, sort: '-createdAt', depth: 0, overrideAccess: false, user } as const

  const [waiting, tiles, applications, messages] = await Promise.all([
    Promise.all(todo.map(async (item) => ({ ...item, total: await countNewest(item.slug, asWhere(item.where)) }))),
    Promise.all(
      shown.map(async ({ slug, labels }) => ({
        slug,
        label: (labels.plural as Record<Lang, string>)[lang],
        total: await count(slug as CollectionSlug),
        drafts: withDrafts.includes(slug) ? await count(slug as CollectionSlug, { _status: { equals: 'draft' } }) : 0,
      })),
    ),
    isSales ? payload.find({ collection: 'applications', ...recent }) : null,
    isSales ? payload.find({ collection: 'messages', ...recent }) : null,
  ])

  const inbox = [
    ...(applications?.docs ?? []).map((doc) => ({
      key: `a${doc.id}`,
      href: `${admin}/collections/applications/${doc.id}`,
      icon: 'handshake',
      title: doc.company,
      note: `${t.application} · ${optionLabel(governorates, doc.governorate, lang)}`,
      state: optionLabel(applicationStatuses, doc.status, lang),
      tone: { new: 'gold', review: 'blue', accepted: 'green', rejected: 'red' }[doc.status],
      at: doc.createdAt,
    })),
    ...(messages?.docs ?? []).map((doc) => ({
      key: `m${doc.id}`,
      href: `${admin}/collections/messages/${doc.id}`,
      icon: 'mail',
      title: doc.name,
      note: [doc.kind === 'quote' ? t.quote : t.contact, doc.subject].filter(Boolean).join(' · '),
      state: doc.handled ? t.handled : t.waiting,
      tone: doc.handled ? 'green' : 'gold',
      at: doc.createdAt,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)

  const tasks = waiting.filter(({ total }) => total > 0)
  const shortDate = new Intl.DateTimeFormat(dates, { day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' })
  const firstName = user.name?.trim().split(/\s+/)[0]

  return (
    <div className="stm-home gutter--left gutter--right">
      <header className="stm-hello">
        <p>{today}</p>
        <h1>
          {hour >= 4 && hour < 12 ? t.morning : t.evening}
          {firstName && (lang === 'ar' ? `، ${firstName}` : `, ${firstName}`)}
        </h1>
      </header>

      <div className={`stm-columns${isSales ? '' : ' is-single'}`}>
        <section aria-labelledby="stm-todo">
          <h2 id="stm-todo">{t.todo}</h2>
          {tasks.length ? (
            <ul className="stm-list">
              {tasks.map(({ slug, label, where, total }) => (
                <li key={label}>
                  <Link href={`${admin}${filter(slug, where)}`} prefetch={false}>
                    <span className={`stm-glyph tone-${sections[slug].tone}`}>
                      <Icon name={sections[slug].icon} />
                    </span>
                    <span className="stm-row-title">{label}</span>
                    <span className="stm-row-count">{number.format(total)}</span>
                    <Icon name="chev" className="stm-chev" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="stm-empty">
              <Icon name="check" />
              <strong>{t.clear}</strong>
              <p>{t.clearHint}</p>
            </div>
          )}
        </section>

        {isSales && (
          <section aria-labelledby="stm-latest">
            <h2 id="stm-latest">{t.latest}</h2>
            {inbox.length ? (
              <ul className="stm-list">
                {inbox.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} prefetch={false}>
                      <span className="stm-glyph tone-gold">
                        <Icon name={item.icon} />
                      </span>
                      <span className="stm-row-title">
                        {item.title}
                        <small>
                          {item.note} · {shortDate.format(new Date(item.at))}
                        </small>
                      </span>
                      <span className={`stm-pill tone-${item.tone}`}>{item.state}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="stm-empty">
                <Icon name="mail" />
                <strong>{t.none}</strong>
                <p>{t.noneHint}</p>
              </div>
            )}
          </section>
        )}
      </div>

      <section aria-labelledby="stm-sections">
        <h2 id="stm-sections">{t.content}</h2>
        <ul className="stm-tiles">
          {tiles.map(({ slug, label, total, drafts }) => (
            <li key={slug} className="stm-tile">
              <Link className="stm-tile-main" href={`${admin}/collections/${slug}`} prefetch={false}>
                <span className={`stm-glyph is-large tone-${sections[slug].tone}`}>
                  <Icon name={sections[slug].icon} />
                </span>
                <span className="stm-tile-label">{label}</span>
                <span className="stm-tile-count">{number.format(total)}</span>
                <small>
                  {withDrafts.includes(slug) &&
                    [`${number.format(total - drafts)} ${t.published}`, drafts && `${number.format(drafts)} ${t.draft}`]
                      .filter(Boolean)
                      .join(' · ')}
                </small>
              </Link>
              {mayAdd(slug) && (
                <Link className="stm-tile-add" href={`${admin}/collections/${slug}/create`} prefetch={false} aria-label={`${t.add}: ${label}`} title={t.add}>
                  <Icon name="plus" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
