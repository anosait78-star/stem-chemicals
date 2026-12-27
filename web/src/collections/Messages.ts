import type { CollectionConfig } from 'payload'

import { allow, hiddenExcept } from '@/access'
import { groups, l } from '@/lib/labels'
import { governorates } from '@/lib/options'

/** Contact messages and quote requests. Created on the server by the website forms. */
export const Messages: CollectionConfig = {
  slug: 'messages',
  labels: { singular: l('رسالة', 'Message'), plural: l('الرسايل وعروض السعر', 'Messages and quotes') },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'mobile', 'handled', 'createdAt'],
    group: groups.sales,
    hidden: hiddenExcept('admin', 'sales'),
  },
  defaultSort: '-createdAt',
  access: {
    read: allow('admin', 'sales'),
    create: allow('admin', 'sales'),
    update: allow('admin', 'sales'),
    delete: allow('admin'),
  },
  fields: [
    {
      name: 'handled',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      label: l('تم الرد', 'Handled'),
      admin: { position: 'sidebar', components: { Cell: '/components/admin/PillCell#PillCell' } },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: [
        { value: 'contact', label: l('رسالة تواصل', 'Contact message') },
        { value: 'quote', label: l('طلب عرض سعر', 'Quote request') },
      ],
      label: l('النوع', 'Type'),
      admin: { position: 'sidebar', components: { Cell: '/components/admin/PillCell#PillCell' } },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: l('الاسم', 'Name') },
        { name: 'mobile', type: 'text', required: true, label: l('الموبايل', 'Mobile') },
        { name: 'email', type: 'email', label: l('الإيميل', 'Email') },
      ],
    },
    { name: 'subject', type: 'text', label: l('الموضوع', 'Subject') },
    { name: 'message', type: 'textarea', maxLength: 5000, label: l('الرسالة', 'Message') },
    {
      type: 'row',
      admin: { condition: (data) => data?.kind === 'quote' },
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', label: l('المنتج', 'Product') },
        { name: 'tons', type: 'number', min: 0, label: l('الكمية (طن)', 'Quantity (tons)') },
        { name: 'governorate', type: 'select', options: governorates, label: l('المحافظة', 'Governorate') },
      ],
    },
  ],
}
