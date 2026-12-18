import type { CollectionConfig } from 'payload'

import { allow, anyone } from '@/access'
import { groups, l } from '@/lib/labels'
import { refreshAfterChange, refreshAfterDelete } from '@/lib/revalidate'

const webp = { formatOptions: { format: 'webp' as const }, withoutEnlargement: true }

/** Public files: photos, product leaflets and SDS. No SVG, because it can carry scripts. */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: l('ملف عام', 'Public file'), plural: l('الصور والنشرات', 'Photos and leaflets') },
  admin: { group: groups.files, defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'] },
  access: {
    read: anyone,
    create: allow('admin', 'agronomist'),
    update: allow('admin', 'agronomist'),
    delete: allow('admin'),
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 320, ...webp },
      { name: 'card', width: 720, ...webp },
      { name: 'large', width: 1600, ...webp },
    ],
  },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      required: true,
      label: l('وصف الصورة أو الملف', 'Description'),
      admin: {
        description: l(
          'اوصف اللي في الصورة ببساطة. جوجل وضعاف البصر بيعتمدوا عليه.',
          'Describe it simply. Google and screen readers rely on it.',
        ),
      },
    },
  ],
}
