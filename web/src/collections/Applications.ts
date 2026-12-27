import { randomInt } from 'crypto'
import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

import { allow, hiddenExcept } from '@/access'
import { syncDistributor } from '@/lib/acceptApplication'
import { groups, l } from '@/lib/labels'
import { applicationStatuses, distributorTypes, governorates } from '@/lib/options'
import { normalizeEgyptianMobile } from '@/lib/phone'

const egyptianMobile: TextFieldSingleValidation = (value) =>
  normalizeEgyptianMobile(value || '') !== null || 'رقم موبايل مصري مش صحيح · Invalid Egyptian mobile'

/** Distributor requests. The website form creates them on the server, never through the public API. */
export const Applications: CollectionConfig = {
  slug: 'applications',
  labels: { singular: l('طلب موزع', 'Application'), plural: l('طلبات الموزعين', 'Applications') },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['reference', 'company', 'type', 'governorate', 'status', 'createdAt'],
    group: groups.sales,
    hidden: hiddenExcept('admin', 'sales'),
    listSearchableFields: ['reference', 'company', 'fullName', 'mobile'],
  },
  defaultSort: '-createdAt',
  access: {
    read: allow('admin', 'sales'),
    create: allow('admin', 'sales'),
    update: allow('admin', 'sales'),
    delete: allow('admin'),
  },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create') data.reference = `STM-${randomInt(10_000_000, 100_000_000)}`
        return data
      },
    ],
    afterChange: [syncDistributor],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: applicationStatuses,
      label: l('الحالة', 'Status'),
      admin: {
        components: { Cell: '/components/admin/PillCell#PillCell' },
        position: 'sidebar',
        description: l(
          'لما تختار "مقبول" بيتعمل موزع مخفي. افتحه من تحت، حدد مكانه، وعلّم "ظاهر على الخريطة".',
          'Choosing "Accepted" creates a hidden distributor. Open it below, set its place, then make it visible.',
        ),
      },
    },
    {
      name: 'reference',
      type: 'text',
      unique: true,
      label: l('رقم الطلب', 'Reference'),
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: l('ملاحظات داخلية', 'Internal notes'),
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        { name: 'fullName', type: 'text', required: true, label: l('الاسم بالكامل', 'Full name') },
        { name: 'company', type: 'text', required: true, label: l('الشركة أو المحل', 'Company or shop') },
      ],
    },
    { name: 'type', type: 'select', required: true, options: distributorTypes, label: l('نوع الطلب', 'Request type') },
    {
      type: 'row',
      fields: [
        { name: 'governorate', type: 'select', required: true, options: governorates, label: l('المحافظة', 'Governorate') },
        { name: 'city', type: 'text', required: true, label: l('المركز أو المدينة', 'District or city') },
      ],
    },
    { name: 'address', type: 'text', required: true, label: l('العنوان', 'Address') },
    {
      type: 'row',
      fields: [
        {
          name: 'mobile',
          type: 'text',
          required: true,
          label: l('الموبايل', 'Mobile'),
          hooks: {
            beforeValidate: [({ value }) => (typeof value === 'string' && normalizeEgyptianMobile(value)) || value],
          },
          validate: egyptianMobile,
        },
        { name: 'email', type: 'email', label: l('الإيميل', 'Email') },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'yearsOfExperience', type: 'number', min: 0, max: 80, label: l('سنين الخبرة', 'Years of experience') },
        { name: 'monthlyTons', type: 'number', min: 0, max: 100000, label: l('الكمية الشهرية (طن)', 'Monthly quantity (tons)') },
        {
          name: 'hasWarehouse',
          type: 'select',
          options: [
            { value: 'yes', label: l('أيوه', 'Yes') },
            { value: 'no', label: l('لأ', 'No') },
          ],
          label: l('عنده مخزن', 'Has a warehouse'),
        },
      ],
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      label: l('المنتجات المهتم بيها', 'Products of interest'),
    },
    {
      type: 'row',
      fields: [
        { name: 'commercialRegister', type: 'upload', relationTo: 'documents', label: l('السجل التجاري', 'Commercial register') },
        { name: 'taxCard', type: 'upload', relationTo: 'documents', label: l('البطاقة الضريبية', 'Tax card') },
      ],
    },
    {
      name: 'distributor',
      type: 'join',
      collection: 'distributors',
      on: 'application',
      label: l('الموزع على الخريطة', 'Distributor on the map'),
      admin: { allowCreate: false, defaultColumns: ['name', 'visible', 'governorate'] },
    },
    { name: 'notes', type: 'textarea', maxLength: 2000, label: l('ملاحظات مقدم الطلب', 'Applicant notes') },
  ],
}
