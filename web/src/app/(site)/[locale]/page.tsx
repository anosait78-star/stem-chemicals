import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { preload } from 'react-dom'

import { CountUp } from '@/components/CountUp'
import { Arrow, Icon } from '@/components/Icon'
import { JsonLd } from '@/components/JsonLd'
import { LogoStage } from '@/components/LogoStage'
import { PostCard } from '@/components/PostCard'
import { CropTile, DistributorBand, IsoBadge, ProductCard, SectionHead } from '@/components/ui'
import { Link } from '@/i18n/navigation'
import { formatNumber } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { getCertificates, getCrops, getPosts, getProducts, getSettings, pageLocale, summarize } from '@/lib/site'
import { organization } from '@/lib/structuredData'

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  return pageMetadata({ locale, path: '', title: seo('home'), description: seo('home_text') })
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const locale = await pageLocale(params)
  const [t, site, settings, products, crops, certificates, posts] = await Promise.all([
    getTranslations('ui'),
    getTranslations('site'),
    getSettings(locale),
    getProducts(locale),
    getCrops(locale),
    getCertificates(locale),
    getPosts(locale),
  ])
  const otherName = (await getTranslations({ locale: locale === 'ar' ? 'en' : 'ar', namespace: 'site' }))('name')
  const { stats } = settings
  // The largest thing on the first screen, so the browser should not wait for the CSS to find it
  preload('/hero-field-mobile.webp?v=2', { as: 'image', fetchPriority: 'high', media: '(max-width: 920px)' })
  preload('/hero-field.svg?v=2', { as: 'image', fetchPriority: 'high', media: '(min-width: 921px)' })
  const codes = certificates.map((c) => c.code)
  const numbers = [
    { key: 'stat_years', icon: 'award', value: stats.years, prefix: '+' },
    { key: 'stat_capacity', icon: 'factory', value: stats.capacity },
    { key: 'stat_products', icon: 'package', value: products.length },
    { key: 'stat_govs', icon: 'map', value: stats.governorates },
  ]

  return (
    <>
      <JsonLd data={organization(settings, site('name'), otherName, site('description'))} />
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <div className="ov" />
        </div>
        <div className="wrap hero-in">
          <div className="hero-txt">
            <span className="eyebrow light">
              <Icon name="leaf" /> {t('hero_eyebrow', { year: String(stats.founded) })}
            </span>
            <h1>{site('tagline')}</h1>
            <p className="lead">{t('hero_sub')}</p>
            <div className="btns">
              <Link className="btn btn-s btn-lg" href="/products">
                {t('btn_products')} <Arrow />
              </Link>
              <Link className="btn btn-ghost btn-lg" href="/become-a-distributor">
                <Icon name="handshake" /> {t('btn_register')}
              </Link>
            </div>
            <ul className="trust">
              {codes.length > 0 && (
                <li>
                  <Icon name="shield" /> <span className="ltr">{codes.join(' · ')}</span>
                </li>
              )}
              <li>
                <Icon name="truck" /> {t('hero_trust_delivery')}
              </li>
              <li>
                <Icon name="flask" /> {t('hero_trust_lab')}
              </li>
            </ul>
          </div>
          <div className="hero-vis">
            <LogoStage name={site('name')} />
            {codes[0] && (
              <div className="float-chip fc1">
                <Icon name="award" />
                <div>
                  <b>{codes[0]}</b>
                  <small>{t('certified')}</small>
                </div>
              </div>
            )}
            <div className="float-chip fc2">
              <Icon name="sprout" />
              <div>
                <b>
                  <span className="ltr">{formatNumber(stats.capacity / 1000)}</span> {t('k_tons')}
                </b>
                <small>{t('per_year')}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-wrap">
        <div className="wrap">
          <div className="stats card">
            {numbers.map(({ key, icon, value, prefix }) => (
              <div className="stat" key={key}>
                <span className="stat-ic">
                  <Icon name={icon} />
                </span>
                <CountUp value={value} prefix={prefix} />
                <span>{t(key)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow={t('feat_eyebrow')} title={t('feat_title')} text={t('feat_sub')} />
          <div className="g4">
            {products
              .filter((p) => p.featured)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.slug} product={summarize(p)} />
              ))}
          </div>
          <div className="center mt">
            <Link className="btn btn-o" href="/products">
              {t('all_products')} <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <SectionHead eyebrow={t('crop_eyebrow')} title={t('crop_title')} text={t('crop_sub')} />
          <div className="crop-grid">
            {crops.map((crop) => (
              <CropTile key={crop.slug} crop={crop} />
            ))}
          </div>
        </div>
      </section>

      {certificates.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <SectionHead eyebrow={t('iso_eyebrow')} title={t('iso_title')} />
            <div className="iso-row">
              {certificates.map((c) => (
                <Link key={c.code} href="/quality" className="iso-item card rv">
                  <IsoBadge code={c.code} />
                  <div>
                    <b>{c.edition || c.code}</b>
                    <small>{c.title}</small>
                  </div>
                </Link>
              ))}
            </div>
            <div className="center mt">
              <Link className="btn btn-o" href="/quality">
                {t('iso_more')} <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead eyebrow={t('news_eyebrow')} title={t('news_title')} />
            <div className="g3">
              {posts.slice(0, 3).map((post) => (
                <PostCard key={post.slug} post={post} locale={locale} />
              ))}
            </div>
            <div className="center mt">
              <Link className="btn btn-o" href="/news">
                {t('all_news')} <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}

      <DistributorBand governorates={stats.governorates} />
    </>
  )
}
