import type { CheckboxField, DateField, Field, GroupField, NumberField, TextField } from 'payload'

import { l } from '@/lib/labels'

export const slugField: TextField = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  label: l('الاسم في الرابط', 'URL name'),
  validate: (value: string | null | undefined) =>
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value || '') ||
    'حروف إنجليزي صغيرة وأرقام وشرطة بس، زي urea-46 · Lowercase letters, numbers and dashes only',
  admin: {
    position: 'sidebar',
    description: l(
      'زي urea-46. ما تغيّرهوش بعد النشر علشان الروابط القديمة ما تقفش.',
      'Like urea-46. Do not change it after publishing, or old links will break.',
    ),
  },
}

export const colorField: TextField = {
  name: 'color',
  type: 'text',
  required: true,
  defaultValue: '#1F7A3A',
  label: l('اللون', 'Color'),
  validate: (value: string | null | undefined) =>
    /^#[0-9a-f]{6}$/i.test(value || '') || 'اكتب اللون زي #1F7A3A · Use a color like #1F7A3A',
  admin: { position: 'sidebar' },
}

export const orderField: NumberField = {
  name: 'order',
  type: 'number',
  defaultValue: 100,
  index: true,
  label: l('الترتيب', 'Order'),
  admin: { position: 'sidebar', description: l('الرقم الأصغر يظهر الأول.', 'Lower numbers come first.') },
}

/** Marks prototype data, so nothing made up is left when the site goes live */
export const demoField: CheckboxField = {
  name: 'demo',
  type: 'checkbox',
  defaultValue: false,
  index: true,
  label: l('بيانات تجريبية', 'Demo data'),
  admin: {
    components: { Cell: '/components/admin/PillCell#PillCell' },
    position: 'sidebar',
    description: l('شيل العلامة لما البيانات تبقى حقيقية.', 'Untick once the data is real.'),
  },
}

export const reviewedField: CheckboxField = {
  name: 'reviewed',
  type: 'checkbox',
  defaultValue: false,
  label: l('راجعه مهندس زراعي', 'Reviewed by an agronomist'),
  admin: {
    position: 'sidebar',
    description: l(
      'علّمها بعد ما المهندس يراجع الصفحة. دي ليكم جوه اللوحة بس، والزوار مش بيشوفوها.',
      'Tick it after an agronomist checks the page. It is for your team only. Visitors never see it.',
    ),
  },
}

const coordinate = (name: 'lat' | 'lng', min: number, max: number, ar: string, en: string): NumberField => ({
  name,
  type: 'number',
  min,
  max,
  label: l(ar, en),
  admin: { step: 0.0001, width: '50%' },
})

/** Limited to Egypt, so swapped or mistyped numbers are refused */
export const locationField: GroupField = {
  name: 'location',
  type: 'group',
  label: l('المكان على الخريطة', 'Map location'),
  admin: {
    description: l(
      'دوس على الخريطة في مكان الموزع، أو اكتب الرقمين من Google Maps.',
      'Click the place on the map, or type the two numbers from Google Maps.',
    ),
  },
  fields: [
    {
      type: 'row',
      fields: [
        coordinate('lat', 21, 32, 'خط العرض', 'Latitude'),
        coordinate('lng', 24, 37, 'خط الطول', 'Longitude'),
      ],
    },
    {
      name: 'picker',
      type: 'ui',
      admin: { components: { Field: '/components/admin/LocationPicker#LocationPicker' } },
    },
  ],
}

/** A list of short translated lines */
export const linesField = (name: string, ar: string, en: string): Field => ({
  name,
  type: 'array',
  label: l(ar, en),
  labels: { singular: l('سطر', 'Line'), plural: l('سطور', 'Lines') },
  fields: [{ name: 'text', type: 'text', localized: true, required: true, label: l('النص', 'Text') }],
})

export const publishedAtField: DateField = {
  name: 'publishedAt',
  type: 'date',
  index: true,
  defaultValue: () => new Date().toISOString(),
  label: l('تاريخ النشر', 'Publish date'),
  admin: { position: 'sidebar' },
}
