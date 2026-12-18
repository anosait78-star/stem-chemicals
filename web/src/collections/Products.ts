import type { CollectionConfig } from 'payload'

import { allow, publishedOrStaff } from '@/access'
import { colorField, demoField, linesField, orderField, slugField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { elementGroups, elements, forms, methods, stages, storageWarnings } from '@/lib/options'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

const onlyPdf = { mimeType: { equals: 'application/pdf' } }

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: l('منتج', 'Product'), plural: l('المنتجات', 'Products') },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'grade', 'form', '_status', 'demo'],
    group: groups.content,
    listSearchableFields: ['name', 'grade', 'slug'],
  },
  defaultSort: 'order',
  access: { read: publishedOrStaff, create: allow('admin'), update: allow('admin'), delete: allow('admin') },
  versions: { drafts: true, maxPerDoc: 30 },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    slugField,
    orderField,
    colorField,
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: l('يظهر في الرئيسية', 'Show on the home page'),
      admin: { position: 'sidebar' },
    },
    demoField,
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', localized: true, required: true, label: l('اسم المنتج', 'Product name') },
        {
          name: 'grade',
          type: 'text',
          required: true,
          label: l('التركيبة المختصرة', 'Grade'),
          admin: { description: l('زي 46-0-0', 'Like 46-0-0') },
        },
      ],
    },
    { name: 'description', type: 'textarea', localized: true, required: true, label: l('الوصف', 'Description') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('صورة المنتج', 'Product photo') },
    {
      name: 'nutrients',
      type: 'array',
      required: true,
      minRows: 1,
      label: l('التركيب والنسب', 'Composition'),
      labels: { singular: l('عنصر', 'Nutrient'), plural: l('عناصر', 'Nutrients') },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'element', type: 'select', required: true, options: elements, label: l('العنصر', 'Element') },
            {
              name: 'percent',
              type: 'number',
              required: true,
              min: 0,
              max: 100,
              label: l('النسبة %', 'Percent'),
              admin: { step: 0.01 },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: l('الفلاتر في باحث المنتجات', 'Product finder filters'),
      fields: [
        { name: 'elementGroups', type: 'select', hasMany: true, required: true, options: elementGroups, label: l('العنصر', 'Nutrient') },
        { name: 'form', type: 'select', required: true, options: forms, label: l('الشكل', 'Form') },
        { name: 'methods', type: 'select', hasMany: true, required: true, options: methods, label: l('طريقة الاستخدام', 'Application') },
        { name: 'stages', type: 'select', hasMany: true, required: true, options: stages, label: l('مرحلة النمو', 'Growth stage') },
        { name: 'crops', type: 'relationship', relationTo: 'crops', hasMany: true, label: l('المحاصيل المناسبة', 'Suitable crops') },
      ],
    },
    { name: 'packaging', type: 'text', localized: true, label: l('التعبئة', 'Packaging') },
    linesField('usage', 'طريقة الاستخدام والكميات', 'How to use and rates'),
    linesField('features', 'المميزات', 'Features'),
    { name: 'storage', type: 'select', hasMany: true, options: storageWarnings, label: l('تحذيرات التخزين', 'Storage warnings') },
    {
      type: 'row',
      fields: [
        { name: 'leaflet', type: 'upload', relationTo: 'media', filterOptions: onlyPdf, label: l('نشرة المنتج (PDF)', 'Leaflet (PDF)') },
        { name: 'sds', type: 'upload', relationTo: 'media', filterOptions: onlyPdf, label: l('ملف SDS (PDF)', 'SDS (PDF)') },
      ],
    },
  ],
}
