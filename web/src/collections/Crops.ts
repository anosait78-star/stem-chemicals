import type { CollectionConfig } from 'payload'

import { agronomistSavesDraftsOnly, reviewedContentAccess } from '@/access'
import { colorField, demoField, orderField, reviewedField, slugField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { cropIcons, elements, needLevels, stages } from '@/lib/options'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

export const Crops: CollectionConfig = {
  slug: 'crops',
  labels: { singular: l('محصول', 'Crop'), plural: l('المحاصيل', 'Crops') },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'season', 'reviewed', '_status'], group: groups.content },
  defaultSort: 'order',
  access: reviewedContentAccess,
  hooks: {
    beforeOperation: [agronomistSavesDraftsOnly],
    afterChange: [refreshAfterChange],
    afterDelete: [refreshAfterDelete],
  },
  versions: { drafts: true, maxPerDoc: 30 },
  fields: [
    slugField,
    orderField,
    {
      name: 'icon',
      type: 'select',
      required: true,
      options: cropIcons,
      label: l('الأيقونة', 'Icon'),
      admin: { position: 'sidebar' },
    },
    colorField,
    reviewedField,
    demoField,
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', localized: true, required: true, label: l('اسم المحصول', 'Crop name') },
        { name: 'season', type: 'text', localized: true, required: true, label: l('الموسم', 'Season') },
      ],
    },
    { name: 'intro', type: 'textarea', localized: true, required: true, label: l('المقدمة', 'Introduction') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('صورة المحصول', 'Crop photo') },
    {
      name: 'needs',
      type: 'array',
      label: l('العناصر اللي محتاجها', 'Nutrient needs'),
      labels: { singular: l('عنصر', 'Nutrient'), plural: l('عناصر', 'Nutrients') },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'element', type: 'select', required: true, options: elements, label: l('العنصر', 'Element') },
            { name: 'level', type: 'select', required: true, options: needLevels, label: l('الاحتياج', 'Level') },
          ],
        },
      ],
    },
    {
      name: 'schedule',
      type: 'array',
      label: l('جدول التسميد بالمراحل', 'Fertilization schedule'),
      labels: { singular: l('مرحلة', 'Stage'), plural: l('مراحل', 'Stages') },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'stage', type: 'select', required: true, options: stages, label: l('المرحلة', 'Stage') },
            {
              name: 'title',
              type: 'text',
              localized: true,
              label: l('اسم خاص للمرحلة', 'Custom stage name'),
              admin: { description: l('اختياري، زي "امتلاء الحبوب".', 'Optional, like "Grain filling".') },
            },
          ],
        },
        { name: 'instructions', type: 'textarea', localized: true, required: true, label: l('تعمل إيه', 'What to do') },
        { name: 'products', type: 'relationship', relationTo: 'products', hasMany: true, label: l('المنتجات', 'Products') },
      ],
    },
    {
      name: 'deficiencies',
      type: 'relationship',
      relationTo: 'deficiencies',
      hasMany: true,
      label: l('أعراض النقص المهمة', 'Key deficiencies'),
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: l('المنتجات المقترحة بالترتيب', 'Recommended products, in order'),
    },
  ],
}
