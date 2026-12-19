'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { track } from '@/lib/analytics'

/** Which clicks count as a contact */
const CLICKS: [RegExp, string][] = [
  [/^https:\/\/wa\.me\//, 'whatsapp_click'],
  [/^tel:/, 'phone_click'],
  [/^mailto:/, 'email_click'],
  [/^https:\/\/www\.google\.com\/maps/, 'directions_click'],
  [/\/api\/media\/file\/.+\.pdf$/, 'leaflet_download'],
]

/** Google Analytics, loaded last so it never slows the page. The ID comes from Site settings. */
export function Analytics({ id }: { id: string }) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a')
      const match = link && CLICKS.find(([pattern]) => pattern.test(link.href))
      if (match) track(match[1], { page: window.location.pathname })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return (
    <>
      <Script id="ga-start" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="lazyOnload" />
    </>
  )
}
