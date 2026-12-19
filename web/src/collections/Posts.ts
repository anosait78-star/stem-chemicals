import type { CollectionConfig } from 'payload'

import { agronomistSavesDraftsOnly, allowField, reviewedContentAccess } from '@/access'
import { demoField, publishedAtField, slugField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: l('مقال أو خبر', 'Post'), plural: l('المقالات والأخبار', 'Posts') },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'kind', 'publishedAt', '_status'], group: groups.content },
  defaultSort: '-publishedAt',
  access: reviewedContentAccess,
  hooks: {
    beforeOperation: [agronomistSavesDraftsOnly],
    afterChange: [refreshAfterChange],
    afterDelete: [refreshAfterDelete],
  },
  versions: { drafts: true, maxPerDoc: 30 },
  fields: [
    slugField,
    publishedAtField,
    demoField,
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'article',
      options: [
        { value: 'article', label: l('مقال إرشادي', 'Guide') },
        { value: 'news', label: l('خبر', 'News') },
      ],
      label: l('النوع', 'Type'),
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewNotes',
      type: 'textarea',
      label: l('ملاحظات المراجعة والمصادر', 'Review notes and sources'),
      // Posts are public once published, but these notes never are
      access: { read: allowField('admin', 'agronomist') },
      admin: {
        rows: 12,
        description: l('لفريق العمل بس. مش بتظهر في الموقع.', 'For the team only. Never shown on the site.'),
      },
    },
    { name: 'title', type: 'text', localized: true, required: true, label: l('العنوان', 'Title') },
    { name: 'excerpt', type: 'textarea', localized: true, required: true, label: l('الملخص', 'Summary') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('الصورة', 'Photo') },
    { name: 'content', type: 'richText', localized: true, required: true, label: l('المحتوى', 'Content') },
    { name: 'products', type: 'relationship', relationTo: 'products', hasMany: true, label: l('منتجات مرتبطة', 'Related products') },
    { name: 'crops', type: 'relationship', relationTo: 'crops', hasMany: true, label: l('محاصيل مرتبطة', 'Related crops') },
  ],
}
