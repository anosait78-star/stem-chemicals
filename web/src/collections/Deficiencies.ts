import type { CollectionConfig } from 'payload'

import { agronomistSavesDraftsOnly, reviewedContentAccess } from '@/access'
import { demoField, orderField, reviewedField, slugField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { elements } from '@/lib/options'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

export const Deficiencies: CollectionConfig = {
  slug: 'deficiencies',
  labels: { singular: l('نقص عنصر', 'Deficiency'), plural: l('أعراض النقص', 'Deficiencies') },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'element', 'reviewed', '_status'], group: groups.content },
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
    reviewedField,
    demoField,
    { name: 'title', type: 'text', localized: true, required: true, label: l('العنوان', 'Title') },
    { name: 'element', type: 'select', required: true, options: elements, label: l('العنصر', 'Element') },
    { name: 'symptoms', type: 'textarea', localized: true, required: true, label: l('الأعراض', 'Symptoms') },
    { name: 'treatment', type: 'textarea', localized: true, label: l('العلاج', 'Treatment') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('صورة الأعراض', 'Symptom photo') },
    { name: 'products', type: 'relationship', relationTo: 'products', hasMany: true, label: l('منتجات العلاج', 'Treatment products') },
  ],
}
