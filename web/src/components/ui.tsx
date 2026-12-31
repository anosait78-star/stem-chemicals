import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import type { CSSProperties, ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { ELEMENTS, type ElementKey } from '@/lib/elements'
import { forms, methods, optionLabel } from '@/lib/options'
import type { Photo, ProductSummary } from '@/lib/site'
import { breadcrumbs } from '@/lib/structuredData'

import { Arrow, Icon } from './Icon'
import { JsonLd } from './JsonLd'

/** Sets CSS variables such as the product or crop color */
export const vars = (values: Record<`--${string}`, string>) => values as CSSProperties

export const useSiteLocale = () => useLocale() as Locale

export function SectionHead({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div className="sec-h rv">
      {eyebrow && (
        <span className="eyebrow">
          <Icon name="leaf" /> {eyebrow}
        </span>
      )}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

type Crumb = { label: string; href: string }

export function PageHead({
  title,
  text,
  crumbs = [],
  children,
}: {
  title: string
  text?: ReactNode
  crumbs?: Crumb[]
  children?: ReactNode
}) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const trail = [{ label: t('nav_home'), href: '/' }, ...crumbs]
  return (
    <section className="phead">
      <JsonLd data={breadcrumbs(locale, [...trail, { label: title }])} />
      <div className="wrap">
        <nav className="crumbs" aria-label={t('breadcrumbs')}>
          {trail.map(({ label, href }) => (
            <span key={href} className="crumbs">
              <Link href={href}>{label}</Link>
              <Icon name="chev" className="flip" />
            </span>
          ))}
          <span aria-current="page">{title}</span>
        </nav>
        {children ?? (
          <>
            <h1>{title}</h1>
            {text && <p>{text}</p>}
          </>
        )}
      </div>
    </section>
  )
}

/** The uploaded picture, or a labelled box until there is one */
export function Picture({
  photo,
  icon,
  label,
  sizes,
  priority,
  children,
}: {
  photo: Photo | null
  icon: string
  label: string
  sizes: string
  priority?: boolean
  children?: ReactNode
}) {
  if (photo) {
    return (
      <div className="photo">
        <Image src={photo.url} alt={photo.alt} fill sizes={sizes} priority={priority} />
      </div>
    )
  }
  return (
    <div className="ph">
      <Icon name={icon} />
      {children}
      <span>{label}</span>
    </div>
  )
}

export function NutrientChip({ element, percent }: { element: ElementKey; percent?: number }) {
  const locale = useSiteLocale()
  const { symbol, color } = ELEMENTS[element]
  return (
    <span className="nut" style={vars({ '--c': color })}>
      <b>{symbol}</b>
      {percent === undefined ? ELEMENTS[element][locale] : `${percent}%`}
    </span>
  )
}

export function ProductCard({ product }: { product: ProductSummary }) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const main = product.nutrients.filter((n) => n.percent >= 1)
  return (
    <article className="pcard card" style={vars({ '--c': product.color })}>
      <div className="pc-top">
        <Picture photo={product.image} icon="package" label={t('ph_product')} sizes="(max-width: 640px) 92vw, 300px">
          <span className="grade">{product.grade}</span>
        </Picture>
        <span className="badge">{optionLabel(forms, product.form, locale)}</span>
      </div>
      <div className="pc-body">
        <h3>{product.name}</h3>
        <div className="nuts">
          {main.slice(0, 4).map((n) => (
            <NutrientChip key={n.element} {...n} />
          ))}
          {main.length < product.nutrients.length && (
            <span className="nut" style={vars({ '--c': ELEMENTS.Zn.color })}>
              <b>+TE</b>
            </span>
          )}
        </div>
        <p>{product.description}</p>
        <div className="tags">
          {/* The labelled box shows it when there is no picture */}
          {product.image && <span className="badge b-p ltr">{product.grade}</span>}
          {product.methods.map((method) => (
            <span key={method} className="badge">
              {optionLabel(methods, method, locale)}
            </span>
          ))}
        </div>
        <Link className="btn btn-o btn-sm" href={`/products/${product.slug}`} aria-label={`${t('details')}: ${product.name}`}>
          {t('details')} <Arrow />
        </Link>
      </div>
    </article>
  )
}

export type CropSummary = { slug: string; name: string; season: string; icon: string; color: string }

export function CropTile({ crop }: { crop: CropSummary }) {
  return (
    <Link className="crop-tile card rv" href={`/crops/${crop.slug}`} style={vars({ '--cc': crop.color })}>
      <span className="crop-ic">
        <Icon name={crop.icon} />
      </span>
      {crop.name}
      <small>{crop.season}</small>
    </Link>
  )
}

export function CropChip({ crop }: { crop: CropSummary }) {
  return (
    <Link className="crop-chip" href={`/crops/${crop.slug}`} style={vars({ '--cc': crop.color })}>
      <span className="ci">
        <Icon name={crop.icon} />
      </span>
      {crop.name}
    </Link>
  )
}

export function IsoBadge({ code }: { code: string }) {
  const text = { textAnchor: 'middle', fontFamily: 'inherit', fill: 'currentColor' } as const
  return (
    <svg className="iso" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M38 34c6-6 14-9 22-9s16 3 22 9" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x="60" y="58" fontSize="24" fontWeight="800" {...text}>
        {code.split(' ')[0]}
      </text>
      <text x="60" y="82" fontSize="19" fontWeight="700" {...text}>
        {code.split(' ').slice(1).join(' ')}
      </text>
    </svg>
  )
}

export function DistributorBand({ governorates }: { governorates: number }) {
  const t = useTranslations('ui')
  return (
    <section className="sec cta-band" style={{ paddingTop: 88 }}>
      <div className="wrap">
        <div className="cta-box rv">
          <div>
            <h2>{t('cta_title')}</h2>
            <p>{t('cta_text', { count: governorates })}</p>
          </div>
          <div className="btns">
            <Link className="btn btn-s btn-lg" href="/become-a-distributor">
              {t('btn_register')} <Arrow />
            </Link>
            <Link className="btn btn-ghost btn-lg" href="/distributors">
              <Icon name="map" /> {t('nav_distributors')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ReviewNote() {
  const t = useTranslations('ui')
  return (
    <div className="note" role="note">
      <Icon name="alert" />
      <span>{t('review_note')}</span>
    </div>
  )
}
