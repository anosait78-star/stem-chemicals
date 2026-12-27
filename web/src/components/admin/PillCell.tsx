'use client'

import { useTranslation } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'

import { langOf } from './sections'

const tones: Record<string, string> = {
  new: 'gold', review: 'blue', accepted: 'green', rejected: 'red',
  quote: 'green', contact: 'slate',
  admin: 'green', sales: 'gold', agronomist: 'blue',
}

/** Per tick box: what to write when ticked and when not. Null writes a quiet dash. */
const ticks: Record<string, { on: [string, string, string]; off: [string, string, string] | null }> = {
  handled: { on: ['green', 'تم الرد', 'Handled'], off: ['gold', 'مستني رد', 'Waiting'] },
  visible: { on: ['green', 'ظاهر', 'Visible'], off: ['slate', 'مخفي', 'Hidden'] },
  demo: { on: ['gold', 'تجريبي', 'Demo'], off: null },
}

/** Shows a choice or a tick box in the lists as a coloured label */
export function PillCell({ cellData, field }: DefaultCellComponentProps) {
  const { i18n } = useTranslation()
  const lang = langOf(i18n.language)
  const name = 'name' in field ? String(field.name) : ''
  const tick = ticks[name]

  if (tick) {
    const look = cellData ? tick.on : tick.off
    if (!look) return <span className="stm-none">—</span>
    return <span className={`stm-pill tone-${look[0]}`}>{look[lang === 'ar' ? 1 : 2]}</span>
  }
  if (!cellData) return <span className="stm-none">—</span>

  const value = String(cellData)
  const options = 'options' in field ? (field.options as { value: string; label: unknown }[]) : []
  const label = options.find((option) => option.value === value)?.label
  return (
    <span className={`stm-pill tone-${tones[value] ?? 'slate'}`}>
      {typeof label === 'string' ? label : ((label as Record<string, string> | undefined)?.[lang] ?? value)}
    </span>
  )
}
