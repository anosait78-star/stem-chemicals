import 'leaflet/dist/leaflet.css'

import L from 'leaflet'

export type Pin = 'distributor' | 'agent' | 'factory'

const ICONS: Record<Pin, string> = { distributor: 'leaf', agent: 'award', factory: 'factory' }

/** Browser only. Load it with a dynamic import. */
export function createMap(element: HTMLElement, center: [number, number], zoom: number, onDrawn?: () => void) {
  // The page keeps scrolling over the map. Zoom with the buttons, a double click or two fingers.
  const map = L.map(element, { scrollWheelZoom: false }).setView(center, zoom)
  map.attributionControl.setPrefix('Leaflet')
  L.tileLayer(process.env.NEXT_PUBLIC_MAP_TILES || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || '© OpenStreetMap contributors',
  })
    .once('load', () => onDrawn?.())
    .addTo(map)
  return map
}

export const pinIcon = (pin: Pin) =>
  L.divIcon({
    className: 'pin-wrap',
    html: `<div class="pin pin-${pin}"><svg><use href="/icons.svg#i-${ICONS[pin]}"/></svg></div>`,
    iconSize: [34, 44],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
  })

export { L }
