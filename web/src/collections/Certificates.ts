import type { CollectionConfig } from 'payload'

import { allow, anyone, hiddenExcept } from '@/access'
import { demoField, orderField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

export const Certificates: CollectionConfig = {
  slug: 'certificates',
  labels: { singular: l('شهادة', 'Certificate'), plural: l('الشهادات', 'Certificates') },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'title', 'demo'],
    group: groups.content,
    hidden: hiddenExcept('admin'),
  },
  defaultSort: 'order',
  access: { read: anyone, create: allow('admin'), update: allow('admin'), delete: allow('admin') },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    orderField,
    demoField,
    {
      type: 'row',
      fields: [
        {
          name: 'code',
          type: 'text',
          required: true,
          unique: true,
          label: l('الرقم', 'Code'),
          admin: { description: l('زي ISO 9001', 'Like ISO 9001') },
        },
        { name: 'edition', type: 'text', label: l('إصدار المواصفة', 'Standard edition') },
        { name: 'validUntil', type: 'date', label: l('سارية لحد', 'Valid until') },
      ],
    },
    { name: 'title', type: 'text', localized: true, required: true, label: l('الاسم', 'Title') },
    { name: 'description', type: 'textarea', localized: true, required: true, label: l('الشرح', 'Description') },
    { name: 'benefit', type: 'textarea', localized: true, label: l('يعني إيه للمزارع', 'What it means for farmers') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('صورة الشهادة', 'Certificate image') },
  ],
}
