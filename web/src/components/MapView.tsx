'use client'

import type { LayerGroup, Map as LeafletMap } from 'leaflet'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { createPortal, preconnect } from 'react-dom'

import type { Pin } from '@/lib/map'

import { Icon } from './Icon'

export type Place = { id: string; name: string; pin: Pin; lat: number; lng: number }

type Props = {
  places: Place[]
  /** The open place, owned by the parent so a list can open it too */
  selected: string | null
  onSelect: (id: string | null) => void
  renderPopup: (id: string) => ReactNode
  zoom?: number
  /** Show a picture of Egypt while the live map loads */
  still?: boolean
}

const EGYPT: [number, number] = [27.6, 31]

const tileHost = new URL(
  (process.env.NEXT_PUBLIC_MAP_TILES || 'https://tile.openstreetmap.org').replace(/\{.*$/, ''),
).origin

export function MapView({ places, selected, onSelect, renderPopup, zoom, still }: Props) {
  preconnect(tileHost)
  const t = useTranslations('ui')
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<LeafletMap | null>(null)
  const markers = useRef<LayerGroup | null>(null)
  const library = useRef<typeof import('@/lib/map') | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [drawn, setDrawn] = useState(false)
  // One box, filled by React for whichever place is open. Names are always text, never markup.
  const [popup, setPopup] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    const element = box.current
    if (!element) return
    let active = true
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        try {
          const lib = await import('@/lib/map')
          if (!active) return
          library.current = lib
          map.current = lib.createMap(element, EGYPT, 6, () => active && setDrawn(true))
          markers.current = lib.L.layerGroup().addTo(map.current)
          setPopup(document.createElement('div'))
          setReady(true)
        } catch {
          if (active) setFailed(true)
        }
      },
      { rootMargin: '300px' },
    )
    observer.observe(element)
    return () => {
      active = false
      observer.disconnect()
      map.current?.remove()
      map.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    const lib = library.current
    if (!ready || !lib || !map.current || !markers.current) return
    markers.current.clearLayers()
    for (const place of places) {
      lib.L.marker([place.lat, place.lng], { icon: lib.pinIcon(place.pin), title: place.name, alt: place.name })
        .on('click', () => onSelect(place.id))
        .addTo(markers.current)
    }
    if (places.length) {
      const bounds = lib.L.latLngBounds(places.map((p) => [p.lat, p.lng]))
      map.current.fitBounds(bounds, { padding: [40, 40], maxZoom: zoom ?? 11, animate: false })
    }
  }, [ready, places, onSelect, zoom])

  // Runs after React has filled the box, so Leaflet measures the popup at its real size
  useEffect(() => {
    const lib = library.current
    const place = places.find((p) => p.id === selected)
    if (!popup || !lib || !map.current || !place) return
    map.current.setView([place.lat, place.lng], Math.max(map.current.getZoom(), 9), { animate: false })
    const current = lib.L.popup({ offset: [0, -34], minWidth: 230, maxWidth: 280, autoPanPadding: [20, 20] })
      .setLatLng([place.lat, place.lng])
      .setContent(popup)
      .openOn(map.current)
    const closed = () => onSelect(null)
    current.on('remove', closed)
    return () => {
      current.off('remove', closed)
      current.remove()
    }
  }, [popup, places, selected, onSelect])

  return (
    <>
      {still && !drawn && !failed && (
        <div className="map-still" dir="ltr">
          <Image src="/map-egypt.webp" alt="" fill sizes="(max-width: 920px) 92vw, 760px" preload />
          <small>© OpenStreetMap contributors</small>
        </div>
      )}
      <div className="map" dir="ltr" ref={box} />
      {failed && (
        <div className="map-fallback">
          <Icon name="map" />
          <p>{t('map_offline')}</p>
        </div>
      )}
      {popup && selected && createPortal(renderPopup(selected), popup)}
    </>
  )
}
