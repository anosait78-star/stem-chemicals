import type { Access, CheckboxFieldValidation, CollectionConfig } from 'payload'

import { allow, allowField, hiddenExcept } from '@/access'
import { demoField, locationField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { distributorTypes, governorates } from '@/lib/options'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

const visibleOrStaff: Access = ({ req }) => (req.user ? true : { visible: { equals: true } })

const needsLocation: CheckboxFieldValidation = (value, { data }) => {
  const location = (data as { location?: { lat?: unknown; lng?: unknown } }).location
  return (
    !value ||
    (typeof location?.lat === 'number' && typeof location?.lng === 'number') ||
    'حدد المكان على الخريطة الأول · Set the map location first'
  )
}

export const Distributors: CollectionConfig = {
  slug: 'distributors',
  labels: { singular: l('موزع', 'Distributor'), plural: l('الموزعين', 'Distributors') },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'governorate', 'phone', 'visible'],
    group: groups.sales,
    hidden: hiddenExcept('admin', 'sales'),
    listSearchableFields: ['name', 'city', 'phone'],
  },
  access: {
    read: visibleOrStaff,
    create: allow('admin', 'sales'),
    update: allow('admin', 'sales'),
    delete: allow('admin'),
  },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      label: l('ظاهر على الخريطة', 'Visible on the map'),
      admin: {
        components: { Cell: '/components/admin/PillCell#PillCell' },
        position: 'sidebar',
        description: l('حدد المكان الأول، وبعدين علّم هنا.', 'Set the location first, then tick this.'),
      },
      validate: needsLocation,
    },
    demoField,
    {
      name: 'application',
      type: 'relationship',
      relationTo: 'applications',
      label: l('طلب التسجيل', 'Application'),
      access: { read: allowField('admin', 'sales') },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', localized: true, required: true, label: l('الاسم', 'Name') },
        { name: 'type', type: 'select', required: true, options: distributorTypes, label: l('النوع', 'Type') },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'governorate',
          type: 'select',
          required: true,
          index: true,
          options: governorates,
          label: l('المحافظة', 'Governorate'),
        },
        { name: 'city', type: 'text', localized: true, required: true, label: l('المركز أو المدينة', 'District or city') },
      ],
    },
    { name: 'address', type: 'text', localized: true, required: true, label: l('العنوان', 'Address') },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true, label: l('التليفون', 'Phone') },
        {
          name: 'whatsapp',
          type: 'text',
          label: l('واتساب', 'WhatsApp'),
          admin: { description: l('سيبه فاضي لو نفس رقم التليفون.', 'Leave empty if same as phone.') },
        },
      ],
    },
    locationField,
  ],
}
