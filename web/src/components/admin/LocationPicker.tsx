'use client'

import { useField } from '@payloadcms/ui'
import type { Map as LeafletMap, Marker } from 'leaflet'
import { useEffect, useRef, useState } from 'react'

const round = (value: number) => Math.round(value * 1e5) / 1e5

/** Admin panel: click the map to fill in the two coordinate fields above it */
export function LocationPicker() {
  const { value: lat, setValue: setLat } = useField<number>({ path: 'location.lat' })
  const { value: lng, setValue: setLng } = useField<number>({ path: 'location.lng' })
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<LeafletMap | null>(null)
  const marker = useRef<Marker | null>(null)
  const library = useRef<typeof import('@/lib/map') | null>(null)
  const pick = useRef<(lat: number, lng: number) => void>(() => {})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    pick.current = (newLat, newLng) => {
      setLat(round(newLat))
      setLng(round(newLng))
    }
  }, [setLat, setLng])

  useEffect(() => {
    let active = true
    void import('@/lib/map').then((lib) => {
      if (!active || !box.current) return
      library.current = lib
      map.current = lib.createMap(box.current, [27.6, 31], 6)
      map.current.on('click', (event) => pick.current(event.latlng.lat, event.latlng.lng))
      setReady(true)
    })
    return () => {
      active = false
      map.current?.remove()
      map.current = null
      marker.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    if (!ready || !library.current || !map.current) return
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      marker.current?.remove()
      marker.current = null
      return
    }
    if (marker.current) {
      marker.current.setLatLng([lat, lng])
    } else {
      marker.current = library.current.L.marker([lat, lng], {
        icon: library.current.L.divIcon({
          className: '',
          html: '<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#23694A;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5)"></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 26],
        }),
      }).addTo(map.current)
      map.current.setView([lat, lng], 12, { animate: false })
    }
  }, [ready, lat, lng])

  return (
    <div
      ref={box}
      dir="ltr"
      className="location-picker"
      style={{ height: 340, borderRadius: 4, zIndex: 0, position: 'relative', cursor: 'crosshair' }}
    />
  )
}
