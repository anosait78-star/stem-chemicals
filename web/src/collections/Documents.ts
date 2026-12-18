import { randomUUID } from 'crypto'
import path from 'path'
import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { allow, hiddenExcept } from '@/access'
import { groups, l } from '@/lib/labels'

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024

/** Private files from distributor applicants. Only admin and sales can open them. */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: l('مستند خاص', 'Private document'), plural: l('المستندات الخاصة', 'Private documents') },
  admin: {
    group: groups.sales,
    useAsTitle: 'originalName',
    defaultColumns: ['originalName', 'mimeType', 'createdAt'],
    hidden: hiddenExcept('admin', 'sales'),
  },
  access: {
    read: allow('admin', 'sales'),
    create: allow('admin', 'sales'),
    update: allow('admin'),
    delete: allow('admin'),
  },
  upload: {
    staticDir: 'private/documents',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
  },
  hooks: {
    beforeOperation: [
      ({ args, operation, req }) => {
        const file = req.file
        if (!file || (operation !== 'create' && operation !== 'update')) return args
        if (file.size > MAX_DOCUMENT_BYTES) {
          throw new APIError('الملف أكبر من 5 ميجا · The file is larger than 5 MB', 400, undefined, true)
        }
        // The stored name reveals nothing about the applicant
        const withData = args as { data?: Record<string, unknown> }
        withData.data = { ...withData.data, originalName: file.name }
        file.name = `${randomUUID()}${path.extname(file.name).toLowerCase()}`
        return args
      },
    ],
  },
  fields: [
    {
      name: 'originalName',
      type: 'text',
      label: l('اسم الملف الأصلي', 'Original file name'),
      admin: { readOnly: true },
    },
  ],
}
