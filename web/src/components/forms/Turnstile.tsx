'use client'

import { useEffect, useRef } from 'react'

import { useSiteLocale } from '../ui'

type Api = { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void }

declare global {
  interface Window {
    turnstile?: Api
  }
}

let loading: Promise<Api> | undefined

function loadScript(): Promise<Api> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('Turnstile did not start')))
    script.onerror = () => {
      loading = undefined // let the next form try again
      script.remove()
      reject(new Error('Turnstile did not load'))
    }
    document.head.append(script)
  })
  return loading
}

/** Cloudflare's bot check. It adds its answer to the form as `cf-turnstile-response`. */
export function Turnstile() {
  const box = useRef<HTMLDivElement>(null)
  const locale = useSiteLocale()

  useEffect(() => {
    let active = true
    let widget: { api: Api; id: string } | undefined
    loadScript()
      .then((api) => {
        if (!active || !box.current) return
        const id = api.render(box.current, {
          sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
          language: locale,
          theme: document.documentElement.dataset.theme,
          size: 'flexible',
        })
        widget = { api, id }
      })
      .catch(() => undefined) // sending then explains that the check is missing
    return () => {
      active = false
      widget?.api.remove(widget.id)
    }
  }, [locale])

  return <div className="bot-check" ref={box} />
}
