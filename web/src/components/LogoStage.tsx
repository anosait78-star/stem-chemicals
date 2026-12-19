'use client'

import Image from 'next/image'
import type { CSSProperties, PointerEvent } from 'react'

import { ELEMENTS } from '@/lib/elements'

const orb = (element: keyof typeof ELEMENTS, position: string) => (
  <span className={`orb ${position}`} style={{ '--oc': ELEMENTS[element].color } as CSSProperties}>
    {element}
  </span>
)

export function LogoStage({ name }: { name: string }) {
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const el = event.currentTarget
    const box = el.getBoundingClientRect()
    const leaving = event.type === 'pointerleave'
    const x = leaving ? 0 : (event.clientX - box.left) / box.width - 0.5
    const y = leaving ? 0 : (event.clientY - box.top) / box.height - 0.5
    el.style.setProperty('--ry', `${(x * 18).toFixed(1)}deg`)
    el.style.setProperty('--rx', `${(-y * 18).toFixed(1)}deg`)
  }

  return (
    <div className="logo-stage" onPointerMove={tilt} onPointerLeave={tilt}>
      <div className="ls-glow" />
      <div className="ls-ring r1" />
      <div className="ls-ring r2" aria-hidden="true">
        {orb('N', 'o1')}
        {orb('P', 'o2')}
        {orb('K', 'o3')}
      </div>
      <div className="ls-ring r3" aria-hidden="true">
        {orb('Zn', 'o4')}
        {orb('Fe', 'o5')}
      </div>
      <div className="ls-card">
        <i className="ls-corner c1" />
        <i className="ls-corner c2" />
        <Image src="/brand/logo-dark.png" alt={name} width={320} height={201} loading="eager" />
      </div>
    </div>
  )
}
