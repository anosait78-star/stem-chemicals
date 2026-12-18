'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'

import { mapsDirections } from '@/lib/format'

import { Icon } from './Icon'
import { MapView } from './MapView'

type Props = { name: string; address: string; lat: number; lng: number }

export function FactoryMap({ name, address, lat, lng }: Props) {
  const t = useTranslations('ui')
  const locale = useLocale()
  const places = useMemo(() => [{ id: 'factory', name, pin: 'factory' as const, lat, lng }], [name, lat, lng])
  const [selected, setSelected] = useState<string | null>('factory')
  return (
    <div className="cmap card">
      <MapView
        places={places}
        selected={selected}
        onSelect={setSelected}
        zoom={13}
        renderPopup={() => (
          <div className="pop" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <h3>{name}</h3>
            <p>{address}</p>
            <div className="pbtns single">
              <a className="b-dir" href={mapsDirections(lat, lng)} target="_blank" rel="noopener">
                <Icon name="nav" />
                {t('directions')}
              </a>
            </div>
          </div>
        )}
      />
    </div>
  )
}
