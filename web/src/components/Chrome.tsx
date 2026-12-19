'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

import { Link, usePathname } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

import { Icon } from './Icon'

const NAV = [
  ['home', '/', 'store'],
  ['about', '/about', 'factory'],
  ['products', '/products', 'package'],
  ['crops', '/crops', 'sprout'],
  ['distributors', '/distributors', 'map'],
  ['quality', '/quality', 'shield'],
  ['contact', '/contact', 'phone'],
] as const

const MORE = [
  ['deficiencies', '/deficiencies', 'alert'],
  ['news', '/news', 'news'],
  ['register', '/become-a-distributor', 'handshake'],
] as const

const isCurrent = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

/** Drawn at twice the shown size at most. The dark one loads only when the theme needs it. */
export function Logo({ name, eager }: { name: string; eager?: boolean }) {
  const size = { width: 96, height: 60 }
  return (
    <>
      <Image className="logo-l" src="/brand/logo-light.png" alt={name} {...size} loading={eager ? 'eager' : 'lazy'} />
      <Image className="logo-d" src="/brand/logo-dark.png" alt={name} {...size} loading="lazy" />
    </>
  )
}

function ThemeButton() {
  const t = useTranslations('ui')
  const toggle = () => {
    const root = document.documentElement
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = theme
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Private mode: the choice lasts for this page only
    }
  }
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={t('theme')} title={t('theme')}>
      <Icon name="moon" className="i-moon" />
      <Icon name="sun" className="i-sun" />
    </button>
  )
}

export function SiteHeader({ locale, name, whatsapp }: { locale: Locale; name: string; whatsapp: string }) {
  const t = useTranslations('ui')
  const pathname = usePathname()
  // The menu belongs to the page it was opened on, so moving to another page closes it
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const close = () => setOpenOn(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const other: Locale = locale === 'ar' ? 'en' : 'ar'

  useEffect(() => {
    if (!open) return
    const opener = menuButton.current
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpenOn(null)
    closeButton.current?.focus()
    document.body.classList.add('locked')
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('locked')
      document.removeEventListener('keydown', onKey)
      opener?.focus()
    }
  }, [open])

  return (
    <>
      <header className="hdr">
        <div className="wrap hdr-in">
          <Link className="brand" href="/">
            <Logo name={name} eager />
          </Link>
          <nav className="nav" aria-label={t('menu')}>
            {NAV.map(([key, href]) => (
              <Link
                key={key}
                href={href}
                className={isCurrent(pathname, href) ? 'on' : ''}
                aria-current={pathname === href ? 'page' : undefined}
              >
                {t(`nav_${key}`)}
              </Link>
            ))}
          </nav>
          <div className="hdr-act">
            <ThemeButton />
            <Link className="lang-btn" href={pathname} locale={other} lang={other}>
              <Icon name="globe" />
              {t('lang_switch')}
            </Link>
            <Link className="btn btn-s btn-sm cta" href="/become-a-distributor">
              <Icon name="handshake" />
              {t('btn_register')}
            </Link>
            <button
              type="button"
              ref={menuButton}
              className="icon-btn burger"
              onClick={() => setOpenOn(pathname)}
              aria-label={t('menu')}
              aria-expanded={open}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <div className={`ovl ${open ? 'open' : ''}`} onClick={close} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-label={t('menu')} inert={!open}>
        <div className="dr-head">
          <Link href="/" onClick={close}>
            <Logo name={name} />
          </Link>
          <button type="button" ref={closeButton} className="icon-btn" onClick={close} aria-label={t('close')}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="dr-nav">
          {[...NAV, ...MORE].map(([key, href, icon]) => (
            <Link key={key} href={href} className={isCurrent(pathname, href) ? 'on' : ''} onClick={close}>
              <Icon name={icon} />
              {t(`nav_${key}`)}
            </Link>
          ))}
        </nav>
        <div className="dr-foot">
          <a className="btn btn-wa btn-block" href={whatsapp} target="_blank" rel="noopener">
            <Icon name="wa" />
            {t('whatsapp')}
          </a>
        </div>
      </aside>
    </>
  )
}
