'use client'

import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useState } from 'react'

import { elementGroups, forms, methods, optionLabel, stages } from '@/lib/options'
import type { ProductSummary } from '@/lib/site'

import { Icon } from './Icon'
import { ProductCard, useSiteLocale } from './ui'

const GROUPS = [
  { key: 'element', label: 'f_element', options: elementGroups, of: (p: ProductSummary) => p.elementGroups },
  { key: 'method', label: 'f_method', options: methods, of: (p: ProductSummary) => p.methods },
  { key: 'form', label: 'f_form', options: forms, of: (p: ProductSummary) => [p.form as string] },
  { key: 'stage', label: 'f_stage', options: stages, of: (p: ProductSummary) => p.stages },
] as const

type Props = { products: ProductSummary[]; crops: { slug: string; name: string }[] }

/** Makes search forgiving: ignores case, Arabic letter variants and diacritics */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className="g3 results">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  )
}

/** Filters live in the address, so a filtered list can be shared, bookmarked and reached with Back */
export function ProductFinder({ products, crops }: Props) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const id = useId()
  const params = useSearchParams()
  const [sheet, setSheet] = useState(false)

  const crop = params.get('crop') ?? ''
  const search = params.get('q') ?? ''
  const chosen = (key: string) => params.get(key)?.split(',').filter(Boolean) ?? []

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    const query = next.toString().replaceAll('%2C', ',')
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }
  const toggle = (key: string, value: string) => {
    const now = chosen(key)
    set(key, (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).join(','))
  }
  const reset = () => window.history.replaceState(null, '', window.location.pathname)

  const words = normalize(search).split(/\s+/).filter(Boolean)
  const results = products.filter(
    (p) =>
      (!crop || p.crops.includes(crop)) &&
      GROUPS.every(({ key, of }) => {
        const values = chosen(key)
        return !values.length || values.some((value) => of(p).includes(value))
      }) &&
      words.every((word) => normalize(`${p.name} ${p.grade} ${p.slug}`).includes(word)),
  )

  const active = [
    ...(crop ? [{ name: crops.find((c) => c.slug === crop)?.name ?? crop, remove: () => set('crop', '') }] : []),
    ...GROUPS.flatMap(({ key, options }) =>
      chosen(key).map((value) => ({ name: optionLabel(options, value, locale), remove: () => toggle(key, value) })),
    ),
  ]

  useEffect(() => {
    if (!sheet) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setSheet(false)
    document.body.classList.add('locked')
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('locked')
      document.removeEventListener('keydown', onKey)
    }
  }, [sheet])

  return (
    <>
      <div className={`ovl ${sheet ? 'open' : ''}`} onClick={() => setSheet(false)} />
      <aside className={`filters card ${sheet ? 'open' : ''}`} aria-label={t('filters')}>
        <div className="f-head">
          <b>
            <Icon name="filter" /> {t('filters')}
          </b>
          <button type="button" className="link" onClick={reset}>
            {t('reset')}
          </button>
        </div>
        <div className="f-body">
          <div className="fg">
            <label className="fl" htmlFor={`${id}-crop`}>
              {t('f_crop')}
            </label>
            <select id={`${id}-crop`} className="inp" value={crop} onChange={(e) => set('crop', e.target.value)}>
              <option value="">{t('all_crops')}</option>
              {crops.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          {GROUPS.map(({ key, label, options }) => (
            <fieldset className="fg" key={key}>
              <legend className="fl">{t(label)}</legend>
              <div className="chips">
                {options.map((option) => (
                  <label className="chip" key={option.value}>
                    <input
                      type="checkbox"
                      checked={chosen(key).includes(option.value)}
                      onChange={() => toggle(key, option.value)}
                    />
                    <span>{option.label[locale]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <button type="button" className="btn btn-p f-done" onClick={() => setSheet(false)}>
          {t('show_results')} ({results.length})
        </button>
      </aside>
      <div className="shop-main">
        <div className="shop-bar">
          <div className="search">
            <Icon name="search" />
            <input
              className="inp"
              type="search"
              value={search}
              onChange={(e) => set('q', e.target.value)}
              placeholder={t('search_ph')}
              aria-label={t('search_ph')}
            />
          </div>
          <button type="button" className="btn btn-o f-toggle" onClick={() => setSheet(true)}>
            <Icon name="filter" /> {t('filters')}
            {active.length > 0 && <span className="f-count">{active.length}</span>}
          </button>
        </div>
        {active.length > 0 && (
          <div className="active-f">
            {active.map(({ name, remove }) => (
              <button type="button" key={name} onClick={remove} aria-label={t('remove_filter', { name })}>
                {name} <Icon name="close" />
              </button>
            ))}
          </div>
        )}
        <h2 className="sr">{t('results_h')}</h2>
        <p className="res-count muted" aria-live="polite">
          <b>{results.length}</b> {t('results')}
        </p>
        {results.length > 0 ? (
          <ProductGrid products={results} />
        ) : (
          <div className="empty card">
            <Icon name="search" />
            <h2>{t('no_results')}</h2>
            <p className="muted">{t('no_results_t')}</p>
            <button type="button" className="btn btn-p mt" onClick={reset}>
              {t('reset')}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
