import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Icon } from '@/components/Icon'
import { DistributorBand, PageHead, Picture, SectionHead } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { getSettings, pageLocale, photo } from '@/lib/site'

type Props = PageProps<'/[locale]/about'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  const t = await getTranslations('ui')
  const { stats } = await getSettings(locale)
  return pageMetadata({ locale, path: '/about', title: seo('about'), description: t('about_sub', { years: stats.years }) })
}

export default async function AboutPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, site, { about, stats }] = await Promise.all([
    getTranslations('ui'),
    getTranslations('site'),
    getSettings(locale),
  ])
  const { chairman, productionLines = [], story = [], timeline = [] } = about ?? {}
  const goals = [
    { key: 'vision', icon: 'target', text: about?.vision },
    { key: 'mission', icon: 'flag', text: about?.mission },
  ].filter((goal) => goal.text)

  return (
    <>
      <PageHead title={t('about_title')} text={t('about_sub', { years: stats.years })} />
      <section className="sec">
        <div className="wrap story">
          <div>
            <span className="eyebrow">
              <Icon name="leaf" /> {t('story_eyebrow')}
            </span>
            <h2>{about?.storyTitle}</h2>
            {story?.map((p) => (
              <p key={p.id}>{p.text}</p>
            ))}
            <div className="timeline">
              {timeline?.map((event) => (
                <div className="tl" key={event.id}>
                  <b>{event.year}</b>
                  <span>{event.text}</span>
                </div>
              ))}
            </div>
          </div>
          <Picture
            photo={photo(about?.storyImage, 'large')}
            icon="factory"
            label={t('ph_story')}
            sizes="(max-width: 920px) 92vw, 570px"
          />
        </div>
      </section>
      {goals.length > 0 && (
        <section className="sec alt">
          <div className="wrap g2">
            {goals.map(({ key, icon, text }) => (
              <div className="vm card rv" key={key}>
                <div className="vm-ic">
                  <Icon name={icon} />
                </div>
                <h2>{t(key)}</h2>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {chairman?.message && (
        <section className="sec">
          <div className="wrap">
            <div className="chair card rv">
              <Picture photo={photo(chairman.photo)} icon="user" label={t('ph_chair')} sizes="280px" />
              <div>
                <span className="eyebrow">
                  <Icon name="leaf" /> {t('chair_eyebrow')}
                </span>
                <blockquote>{chairman.message}</blockquote>
                <cite>
                  {chairman.name}
                  <small>
                    {chairman.title} — {site('name')}
                  </small>
                </cite>
              </div>
            </div>
          </div>
        </section>
      )}
      {productionLines && productionLines.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead eyebrow={t('lines_eyebrow')} title={t('lines_title', { count: productionLines.length })} />
            <div className="g4">
              {productionLines.map((line) => (
                <div className="line card rv" key={line.id}>
                  <div className="l-ic">
                    <Icon name={line.icon} />
                  </div>
                  <h3>{line.name}</h3>
                  <p>{line.text}</p>
                  <span className="cap">
                    {formatNumber(line.capacity)} <small>{t('tons_year')}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <DistributorBand governorates={stats.governorates} />
    </>
  )
}
