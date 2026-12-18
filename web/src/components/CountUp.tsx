'use client'

import { useEffect, useRef } from 'react'

import { formatNumber } from '@/lib/format'

type Props = { value: number; prefix?: string }

/** The real number is in the page from the start. The count is only an effect on top. */
export function CountUp({ value, prefix = '' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / 1600)
        el.textContent = prefix + formatNumber(Math.round(value * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      el.textContent = prefix + formatNumber(value)
    }
  }, [value, prefix])

  return (
    <b className="num" ref={ref}>
      {prefix + formatNumber(value)}
    </b>
  )
}
