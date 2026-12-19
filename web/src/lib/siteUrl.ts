export const siteURL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:30000').replace(/\/$/, '')

export const absolute = (path: string) => new URL(path, siteURL).toString()

/**
 * Search engines are kept out unless the live server says otherwise. A preview, or a site that still
 * holds demo content, must never reach Google.
 */
export const indexable = process.env.SITE_INDEXABLE === 'true'
