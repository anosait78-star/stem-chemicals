'use client'

import { useConfig, useEntityVisibility, useTranslation } from '@payloadcms/ui'
import type { CollectionSlug } from 'payload'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Icon } from '@/components/Icon'

import { langOf, searchable, sections } from './sections'

type Result = { key: string; href: string; icon: string; tone: string; title: string; note: string }

const words = {
  ar: { open: 'بحث', placeholder: 'دوّر على منتج أو طلب أو قسم', add: 'إضافة', section: 'قسم', empty: 'مفيش نتايج', emptyHint: 'جرّب كلمة أقصر، أو رقم الطلب، أو الموبايل.', failed: 'البحث ما كملش. اتأكد من النت وجرّب تاني.', results: 'النتايج', close: 'اقفل البحث', settings: 'إعدادات الموقع' },
  en: { open: 'Search', placeholder: 'Find a product, request or section', add: 'Add', section: 'Section', empty: 'No results', emptyHint: 'Try a shorter word, a request number or a mobile number.', failed: 'Search did not finish. Check your connection and try again.', results: 'Results', close: 'Close search', settings: 'Site settings' },
}

/** Quick search over the whole panel. Opens with Ctrl+K or Cmd+K. Only finds what the user may read. */
export function Spotlight() {
  const { i18n } = useTranslation()
  const t = words[langOf(i18n.language)]
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK') {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button type="button" className="stm-search-button" onClick={() => setOpen(true)} aria-label={t.open}>
        <Icon name="search" />
        <span>{t.open}</span>
        <kbd dir="ltr">Ctrl K</kbd>
      </button>
      {open && createPortal(<SearchBox onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

const nothing = { term: '', results: [] as Result[], failed: false }

function SearchBox({ onClose }: { onClose: () => void }) {
  const { config } = useConfig()
  const { visibleEntities } = useEntityVisibility()
  const { i18n } = useTranslation()
  const router = useRouter()
  const lang = langOf(i18n.language)
  const t = words[lang]
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState(nothing)
  const [selected, setSelected] = useState(0)

  const admin = config.routes.admin
  const label = useCallback(
    (value: unknown, fallback: string) =>
      typeof value === 'string' ? value : ((value as Record<string, string> | undefined)?.[lang] ?? fallback),
    [lang],
  )

  const places = useMemo<Result[]>(() => {
    const collections = config.collections.filter(({ slug }) => visibleEntities?.collections.includes(slug) && sections[slug])
    return [
      ...collections.map(({ slug, labels }) => ({
        key: `go-${slug}`,
        href: `${admin}/collections/${slug}`,
        ...sections[slug],
        title: label(labels?.plural, slug),
        note: t.section,
      })),
      ...(visibleEntities?.globals.includes('site-settings')
        ? [{ key: 'settings', href: `${admin}/globals/site-settings`, ...sections['site-settings'], title: t.settings, note: t.section }]
        : []),
    ]
  }, [admin, config.collections, label, t, visibleEntities])

  // A modal keeps the keyboard inside. Closing it, not just removing it, gives focus back to where it was.
  const close = () => dialog.current?.close()
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK') dialog.current?.close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const term = query.trim()

  useEffect(() => {
    if (term.length < 2) return
    const stop = new AbortController()
    const timer = setTimeout(async () => {
      const slugs = (Object.keys(searchable) as CollectionSlug[]).filter((slug) => visibleEntities?.collections.includes(slug))
      const answers = await Promise.allSettled(
        slugs.map(async (slug) => {
          const { title, fields } = searchable[slug]
          const params = new URLSearchParams({ depth: '0', limit: '4', draft: 'true', locale: lang })
          fields.forEach((field, i) => params.set(`where[or][${i}][${field}][like]`, term))
          const response = await fetch(`${config.routes.api}/${slug}?${params}`, { credentials: 'include', signal: stop.signal })
          if (!response.ok) throw new Error(String(response.status))
          const { docs } = (await response.json()) as { docs: Record<string, unknown>[] }
          const singular = label(config.collections.find((c) => c.slug === slug)?.labels?.singular, slug)
          return docs.map((doc) => ({
            key: `${slug}-${doc.id}`,
            href: `${admin}/collections/${slug}/${doc.id}`,
            ...sections[slug],
            title: String(doc[title] || doc.id),
            note: [singular, doc.grade ?? doc.reference ?? doc.mobile].filter(Boolean).join(' · '),
          }))
        }),
      )
      if (stop.signal.aborted) return
      setAnswer({
        term,
        results: answers.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])),
        failed: answers.some((result) => result.status === 'rejected'),
      })
    }, 200)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [admin, config, label, lang, term, visibleEntities])

  const searching = term.length >= 2
  const busy = searching && answer.term !== term

  const list = useMemo(() => {
    const word = term.toLowerCase()
    return [...(word ? places.filter(({ title }) => title.toLowerCase().includes(word)) : places), ...(searching ? answer.results : [])]
  }, [answer.results, places, searching, term])

  const current = Math.min(selected, Math.max(list.length - 1, 0))

  useEffect(() => {
    dialog.current?.querySelector(`#stm-hit-${current}`)?.scrollIntoView({ block: 'nearest' })
  }, [current])

  const go = (href: string) => {
    close()
    router.push(href)
  }

  const onInputKey = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (list.length) setSelected((current + step + list.length) % list.length)
    } else if (event.key === 'Enter' && list[current]) {
      event.preventDefault()
      go(list[current].href)
    }
  }

  return (
    <dialog
      ref={dialog}
      className="stm-spotlight"
      aria-label={t.open}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="stm-spotlight-box">
        <div className="stm-spotlight-field">
          <Icon name="search" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="stm-hits"
            aria-activedescendant={list.length ? `stm-hit-${current}` : undefined}
            aria-label={t.placeholder}
            autoComplete="off"
            placeholder={t.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelected(0)
            }}
            onKeyDown={onInputKey}
          />
          <button type="button" onClick={close} aria-label={t.close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="stm-hits" id="stm-hits" role="listbox" aria-label={t.results} aria-busy={busy}>
          {list.map((item, i) => (
            <div
              key={item.key}
              id={`stm-hit-${i}`}
              role="option"
              aria-selected={i === current}
              className="stm-hit"
              onMouseMove={() => i !== current && setSelected(i)}
              onClick={() => go(item.href)}
            >
              <span className={`stm-glyph tone-${item.tone}`}>
                <Icon name={item.icon} />
              </span>
              <strong>{item.title}</strong>
              <span>{item.note}</span>
            </div>
          ))}
        </div>
        {searching && !busy && answer.failed && (
          <p className="stm-hits-note" role="alert">
            {t.failed}
          </p>
        )}
        {!list.length && !busy && !answer.failed && (
          <p className="stm-hits-note" role="status">
            <strong>{t.empty}</strong>
            {t.emptyHint}
          </p>
        )}
      </div>
    </dialog>
  )
}
