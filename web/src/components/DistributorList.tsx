'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { mapsDirections, phoneLink, toInternational, whatsappLink } from '@/lib/format'
import { distributorTypes, governorates, optionLabel } from '@/lib/options'

import { Icon } from './Icon'
import { useSiteLocale } from './ui'

export type DistributorSummary = {
  id: number
  name: string
  type: string
  governorate: string
  city: string
  address: string
  phone: string
  whatsapp: string
  lat: number
  lng: number
}

/** Phase 4 adds the map next to this list */
export function DistributorList({ distributors }: { distributors: DistributorSummary[] }) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const [governorate, setGovernorate] = useState('')
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')

  const covered = governorates.filter((g) => distributors.some((d) => d.governorate === g.value))
  const query = search.trim().toLowerCase()
  const results = distributors.filter(
    (d) =>
      (!governorate || d.governorate === governorate) &&
      (!type || d.type === type) &&
      `${d.name} ${d.city}`.toLowerCase().includes(query),
  )

  return (
    <>
      <div className="dfilters card">
        <select
          className="inp"
          value={governorate}
          onChange={(e) => setGovernorate(e.target.value)}
          aria-label={t('gov_l')}
        >
          <option value="">{t('all_govs')}</option>
          {covered.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label[locale]}
            </option>
          ))}
        </select>
        <select className="inp" value={type} onChange={(e) => setType(e.target.value)} aria-label={t('all_types')}>
          <option value="">{t('all_types')}</option>
          {distributorTypes.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label[locale]}
            </option>
          ))}
        </select>
        <div className="search">
          <Icon name="search" />
          <input
            className="inp"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('dist_search')}
            aria-label={t('dist_search')}
          />
        </div>
        <span className="dcount" aria-live="polite">
          <b>{results.length}</b> {t('dist_found')}
        </span>
      </div>
      {results.length === 0 ? (
        <div className="empty card">
          <Icon name="map" />
          <p className="muted">{t('no_dist')}</p>
        </div>
      ) : (
        <ul className="g3 dgrid">
          {results.map((d) => (
            <li className="dcard card" key={d.id}>
              <h2>{d.name}</h2>
              <span className={`badge ${d.type === 'agent' ? 'b-s' : 'b-p'}`}>
                {optionLabel(distributorTypes, d.type, locale)}
              </span>
              <p>
                <Icon name="pin" />
                <span>
                  {d.address} — {d.city}
                  {locale === 'ar' ? '، ' : ', '}
                  {optionLabel(governorates, d.governorate, locale)}
                </span>
              </p>
              <p>
                <Icon name="phone" /> <span className="ltr">{d.phone}</span>
              </p>
              <div className="dbtns">
                <a className="btn btn-p btn-sm" href={phoneLink(d.phone)} aria-label={`${t('call')}: ${d.name}`}>
                  <Icon name="phone" /> {t('call')}
                </a>
                <a
                  className="btn btn-wa btn-sm"
                  href={whatsappLink(toInternational(d.whatsapp))}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${t('whatsapp')}: ${d.name}`}
                >
                  <Icon name="wa" /> {t('whatsapp')}
                </a>
                <a
                  className="btn btn-o btn-sm"
                  href={mapsDirections(d.lat, d.lng)}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${t('directions')}: ${d.name}`}
                >
                  <Icon name="nav" /> {t('directions')}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
