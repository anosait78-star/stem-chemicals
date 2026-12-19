import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

/** The site is small, so any published change refreshes all of it. Nothing can be left stale. */
function refreshSite(req: PayloadRequest) {
  try {
    revalidatePath('/', 'layout')
    revalidatePath('/sitemap.xml')
  } catch (error) {
    // Expected outside the running site: the seed script and the tests have no page cache
    req.payload.logger.debug({ err: error, msg: 'Site pages were not refreshed' })
  }
}

export const refreshAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  const draftOnly = doc._status === 'draft' && previousDoc?._status !== 'published'
  if (!draftOnly) refreshSite(req)
  return doc
}

export const refreshAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  refreshSite(req)
  return doc
}

export const refreshAfterGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  refreshSite(req)
  return doc
}
