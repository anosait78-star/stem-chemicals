import type { Locale } from '@/i18n/routing'

export const ELEMENTS = {
  N: { symbol: 'N', ar: 'نيتروجين', en: 'Nitrogen', color: '#1E88E5' },
  P: { symbol: 'P₂O₅', ar: 'فوسفور', en: 'Phosphorus', color: '#EF6C00' },
  K: { symbol: 'K₂O', ar: 'بوتاسيوم', en: 'Potassium', color: '#8E24AA' },
  S: { symbol: 'S', ar: 'كبريت', en: 'Sulfur', color: '#B08900' },
  Ca: { symbol: 'Ca', ar: 'كالسيوم', en: 'Calcium', color: '#5D7A8C' },
  Mg: { symbol: 'Mg', ar: 'ماغنسيوم', en: 'Magnesium', color: '#43A047' },
  Zn: { symbol: 'Zn', ar: 'زنك', en: 'Zinc', color: '#00897B' },
  Fe: { symbol: 'Fe', ar: 'حديد', en: 'Iron', color: '#A1503A' },
  Mn: { symbol: 'Mn', ar: 'منجنيز', en: 'Manganese', color: '#6D4C41' },
  B: { symbol: 'B', ar: 'بورون', en: 'Boron', color: '#00838F' },
} as const satisfies Record<string, { symbol: string; color: string } & Record<Locale, string>>

export type ElementKey = keyof typeof ELEMENTS
