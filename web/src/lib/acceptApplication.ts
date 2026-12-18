import type { CollectionAfterChangeHook } from 'payload'

import type { Application } from '@/payload-types'

/**
 * Accepting an application creates its distributor, hidden until sales set the place on the map.
 * Taking the acceptance back hides it again. Nothing is deleted or created twice.
 */
export const syncDistributor: CollectionAfterChangeHook<Application> = async ({ doc, previousDoc, req }) => {
  const accepted = doc.status === 'accepted'
  const wasAccepted = previousDoc?.status === 'accepted'
  if (accepted === wasAccepted) return doc

  const { docs } = await req.payload.find({
    collection: 'distributors',
    where: { application: { equals: doc.id } },
    limit: 1,
    depth: 0,
    req,
  })
  const existing = docs[0]

  if (accepted && !existing) {
    const { type, governorate, city, address, mobile } = doc
    await req.payload.create({
      collection: 'distributors',
      // Names are typed once by the applicant. English falls back to this until someone translates it.
      locale: 'ar',
      data: { name: doc.company, type, governorate, city, address, phone: mobile, visible: false, application: doc.id },
      req,
    })
  } else if (!accepted && existing?.visible) {
    await req.payload.update({ collection: 'distributors', id: existing.id, data: { visible: false }, req })
  }
  return doc
}
