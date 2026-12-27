'use client'

import { Hamburger, Link, NavToggler, useNav, useTheme } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

import { Icon } from '@/components/Icon'

import { type Lang, sections } from './sections'

type Props = {
  adminRoute: string
  groups: { label: string; items: { slug: string; id: string; href: string; label: string }[] }[]
  lang: Lang
  user: { name: string; email: string }
  waiting: Record<string, number>
}

const words = {
  ar: { home: 'الرئيسية', site: 'افتح الموقع', logout: 'خروج', light: 'فاتح', dark: 'داكن', auto: 'تلقائي', theme: 'شكل اللوحة', account: 'حسابي', waiting: 'مستني' },
  en: { home: 'Home', site: 'View site', logout: 'Log out', light: 'Light', dark: 'Dark', auto: 'Auto', theme: 'Appearance', account: 'My account', waiting: 'waiting' },
}

export function NavClient({ adminRoute, groups, lang, user, waiting }: Props) {
  const pathname = usePathname()
  const { hydrated, navOpen, navRef, shouldAnimate } = useNav()
  const { autoMode, setTheme, theme } = useTheme()
  const t = words[lang]
  // Payload accepts 'auto' here (its own account page uses it), but its type leaves it out
  const choose = setTheme as (value: 'light' | 'dark' | 'auto') => void
  const mode = autoMode ? 'auto' : theme

  const link = (href: string, label: string, icon: string, tone: string, id?: string, count = 0) => {
    const active = href === adminRoute ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
    return (
      <Link
        key={href}
        href={href}
        id={id}
        prefetch={false}
        className={`stm-link${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        <span className={`stm-glyph tone-${tone}`}>
          <Icon name={icon} />
        </span>
        <span className="stm-link-label">{label}</span>
        {count > 0 && (
          <span className="stm-badge">
            {count > 99 ? '99+' : count}
            <span className="sr-only"> {t.waiting}</span>
          </span>
        )}
      </Link>
    )
  }

  return (
    <aside
      className={['nav', navOpen && 'nav--nav-open', shouldAnimate && 'nav--nav-animate', hydrated && 'nav--nav-hydrated']
        .filter(Boolean)
        .join(' ')}
      inert={!navOpen ? true : undefined}
    >
      <div className="nav__scroll" ref={navRef}>
        <nav className="nav__wrap">
          {link(adminRoute, t.home, 'home', 'slate')}
          {groups.map(({ label, items }) => (
            <div className="stm-group" key={label}>
              <div className="stm-group-label">{label}</div>
              {items.map((item) => {
                const { icon, tone } = sections[item.slug] ?? { icon: 'file', tone: 'slate' }
                return link(item.href, item.label, icon, tone, item.id, waiting[item.slug])
              })}
            </div>
          ))}
        </nav>
        <div className="stm-foot">
          <div className="stm-segment" role="group" aria-label={t.theme}>
            {(['light', 'dark', 'auto'] as const).map((value) => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => choose(value)}>
                {t[value]}
              </button>
            ))}
          </div>
          <Link className="stm-me" href={`${adminRoute}/account`} prefetch={false} title={t.account}>
            <span className="stm-avatar" aria-hidden="true">
              {user.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="stm-me-text">
              <strong>{user.name}</strong>
              <bdi>{user.email}</bdi>
            </span>
          </Link>
          <div className="stm-foot-links">
            <a href={`/${lang}`} target="_blank" rel="noreferrer">
              {t.site}
            </a>
            <Link href={`${adminRoute}/logout`} prefetch={false}>
              {t.logout}
            </Link>
          </div>
        </div>
      </div>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavToggler className="nav__mobile-close" tabIndex={!navOpen ? -1 : undefined}>
            <Hamburger isActive />
          </NavToggler>
        </div>
      </div>
    </aside>
  )
}
