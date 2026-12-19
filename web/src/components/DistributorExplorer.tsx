'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useRef, useState } from 'react'

import { mapsDirections, phoneLink, toInternational, whatsappLink } from '@/lib/format'
import { distributorTypes, governorates, optionLabel } from '@/lib/options'

import { Icon } from './Icon'
import { MapView } from './MapView'
import { useSiteLocale } from './ui'

export type DistributorSummary = {
  id: number
  name: string
  type: 'distributor' | 'agent'
  governorate: string
  city: string
  address: string
  phone: string
  whatsapp: string
  lat: number
  lng: number
}

type Props = { distributors: DistributorSummary[]; showGovernorates?: boolean }

export function DistributorExplorer({ distributors, showGovernorates = true }: Props) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const [governorate, setGovernorate] = useState('')
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const mapBox = useRef<HTMLDivElement>(null)

  const covered = governorates.filter((g) => distributors.some((d) => d.governorate === g.value))
  const results = useMemo(() => {
    const query = search.trim().toLowerCase()
    return distributors.filter(
      (d) =>
        (!governorate || d.governorate === governorate) &&
        (!type || d.type === type) &&
        `${d.name} ${d.city}`.toLowerCase().includes(query),
    )
  }, [distributors, governorate, type, search])
  const places = useMemo(
    () => results.map(({ id, name, type: pin, lat, lng }) => ({ id: String(id), name, pin, lat, lng })),
    [results],
  )

  const filter = (apply: (value: string) => void) => (event: { target: { value: string } }) => {
    setSelected(null)
    apply(event.target.value)
  }

  const show = (id: number) => {
    setSelected(String(id))
    // On phones the list is under the map, so bring the map back into view
    if (window.matchMedia('(max-width: 920px)').matches) mapBox.current?.scrollIntoView({ block: 'center' })
  }

  const place = (d: DistributorSummary) =>
    [d.address, d.city, optionLabel(governorates, d.governorate, locale)].join(locale === 'ar' ? '، ' : ', ')

  const badge = (d: DistributorSummary) => (
    <span className={`badge ${d.type === 'agent' ? 'b-s' : 'b-p'}`}>{optionLabel(distributorTypes, d.type, locale)}</span>
  )

  const renderPopup = useCallback(
    (id: string) => {
      const d = distributors.find((item) => String(item.id) === id)
      if (!d) return null
      return (
        <div className="pop" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
          <h3>{d.name}</h3>
          {badge(d)}
          <p>
            <Icon name="pin" />
            <span>{place(d)}</span>
          </p>
          <p>
            <Icon name="phone" />
            <span className="ltr">{d.phone}</span>
          </p>
          <div className="pbtns">
            <a className="b-call" href={phoneLink(d.phone)}>
              <Icon name="phone" />
              {t('call')}
            </a>
            <a className="b-wa" href={whatsappLink(toInternational(d.whatsapp))} target="_blank" rel="noopener">
              <Icon name="wa" />
              {t('whatsapp')}
            </a>
            <a className="b-dir" href={mapsDirections(d.lat, d.lng)} target="_blank" rel="noopener">
              <Icon name="nav" />
              {t('directions')}
            </a>
          </div>
        </div>
      )
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- badge and place only depend on locale
    [distributors, locale, t],
  )

  return (
    <>
      <div className={`dfilters card ${showGovernorates ? '' : 'no-gov'}`}>
        {showGovernorates && (
          <select className="inp" value={governorate} onChange={filter(setGovernorate)} aria-label={t('gov_l')}>
            <option value="">{t('all_govs')}</option>
            {covered.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label[locale]}
              </option>
            ))}
          </select>
        )}
        <select className="inp" value={type} onChange={filter(setType)} aria-label={t('type_l')}>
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
            onChange={filter(setSearch)}
            placeholder={t('dist_search')}
            aria-label={t('dist_search')}
          />
        </div>
        <span className="dcount" aria-live="polite">
          <b>{results.length}</b> {t('dist_found')}
        </span>
      </div>
      <div className="dlayout">
        <div className="dmap card" ref={mapBox}>
          <MapView still places={places} selected={selected} onSelect={setSelected} renderPopup={renderPopup} />
        </div>
        <div className="dlist card">
          <h2 className="dlist-h">
            <span>
              <Icon name="store" /> {t('dist_list')}
            </span>
          </h2>
          {results.length === 0 ? (
            <div className="empty">
              <Icon name="map" />
              <p className="muted">{t('no_dist')}</p>
            </div>
          ) : (
            <ul className="dlist-in">
              {results.map((d) => (
                <li className={`ditem ${selected === String(d.id) ? 'on' : ''}`} key={d.id}>
                  <button type="button" onClick={() => show(d.id)}>
                    <b>{d.name}</b> {badge(d)} <span className="sr">{t('show_on_map')}</span>
                  </button>
                  <span>
                    <Icon name="pin" /> {place(d)}
                  </span>
                  <span className="dlinks">
                    <a href={phoneLink(d.phone)} aria-label={`${d.phone} ${d.name}`}>
                      <Icon name="phone" /> <span className="ltr">{d.phone}</span>
                    </a>
                    <a
                      href={whatsappLink(toInternational(d.whatsapp))}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${t('whatsapp')} ${d.name}`}
                    >
                      <Icon name="wa" /> {t('whatsapp')}
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="legend">
        {distributorTypes.map((d) => (
          <span key={d.value}>
            <i style={{ background: d.value === 'agent' ? 'var(--agent)' : 'var(--p)' }} />
            {d.label[locale]}
          </span>
        ))}
      </div>
    </>
  )
}
