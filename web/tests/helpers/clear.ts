import type { CollectionSlug, Payload } from 'payload'

/**
 * Empties collections straight in the test database, past the hooks. Old versions go too:
 * `draft: true` queries read them, so leftovers look like documents that still exist.
 */
export async function clear(payload: Payload, collections: CollectionSlug[]) {
  for (const collection of collections) {
    if (payload.collections[collection].config.versions) {
      await payload.db.deleteVersions({ collection, where: {} })
    }
    await payload.db.deleteMany({ collection, where: {} })
  }
}
