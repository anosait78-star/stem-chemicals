'use client'

import { useEffect } from 'react'

import { usePathname } from '@/i18n/navigation'

/**
 * Fades in `.rv` blocks as they scroll into view. Only blocks below the screen are hidden first,
 * so the page is complete without JavaScript and the top never flashes.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const below = [...document.querySelectorAll('.rv')].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    )
    below.forEach((el) => el.classList.add('rv-wait'))
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return
          target.classList.remove('rv-wait')
          observer.unobserve(target)
        }),
      { threshold: 0.08 },
    )
    below.forEach((el) => observer.observe(el))
    return () => {
      observer.disconnect()
      below.forEach((el) => el.classList.remove('rv-wait'))
    }
  }, [pathname])

  return null
}
