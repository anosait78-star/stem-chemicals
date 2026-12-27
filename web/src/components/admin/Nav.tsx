import { EntityType, groupNavItems } from '@payloadcms/ui/shared'
import type { ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import { hasRole } from '@/access'
import type { User } from '@/payload-types'

import { NavClient } from './NavClient'
import { langOf } from './sections'

/** The side menu: sections with icons, and how many requests and messages are waiting */
export async function Nav({ i18n, payload, permissions, user, visibleEntities }: ServerProps) {
  if (!payload || !permissions || !visibleEntities) return null
  const { collections, globals, routes } = payload.config
  const lang = langOf(i18n.language)

  const groups = groupNavItems(
    [
      ...collections
        .filter(({ slug }) => visibleEntities.collections.includes(slug))
        .map((entity) => ({ type: EntityType.collection as const, entity })),
      ...globals
        .filter(({ slug }) => visibleEntities.globals.includes(slug))
        .map((entity) => ({ type: EntityType.global as const, entity })),
    ],
    permissions,
    i18n,
  ).map(({ entities, label }) => ({
    label,
    items: entities.map(({ slug, type, label: name }) => ({
      slug,
      id: type === EntityType.global ? `nav-global-${slug}` : `nav-${slug}`,
      href: formatAdminURL({
        adminRoute: routes.admin,
        path: type === EntityType.global ? `/globals/${slug}` : `/collections/${slug}`,
      }),
      label: typeof name === 'string' ? name : ((name as Record<string, string>)?.[lang] ?? slug),
    })),
  }))

  const waiting: Record<string, number> = {}
  if (hasRole(user as User, 'admin', 'sales')) {
    const [applications, messages] = await Promise.all([
      payload.count({ collection: 'applications', where: { status: { equals: 'new' } }, overrideAccess: false, user }),
      payload.count({ collection: 'messages', where: { handled: { not_equals: true } }, overrideAccess: false, user }),
    ])
    waiting.applications = applications.totalDocs
    waiting.messages = messages.totalDocs
  }

  const me = user as User | undefined
  return (
    <NavClient
      adminRoute={routes.admin}
      groups={groups}
      lang={lang}
      user={{ name: me?.name || me?.email || '', email: me?.email || '' }}
      waiting={waiting}
    />
  )
}
