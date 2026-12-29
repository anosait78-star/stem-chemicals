import type { Access, CollectionBeforeOperationHook, FieldAccess, GlobalBeforeOperationHook, PayloadRequest } from 'payload'
import { Forbidden } from 'payload'

import type { User } from '@/payload-types'

export type Role = User['role']

export const hasRole = (user: PayloadRequest['user'], ...allowed: Role[]) =>
  Boolean(user && allowed.includes(user.role))

export const allow =
  (...allowed: Role[]): Access =>
  ({ req }) =>
    hasRole(req.user, ...allowed)

export const allowField =
  (...allowed: Role[]): FieldAccess =>
  ({ req }) =>
    hasRole(req.user, ...allowed)

/** `admin.hidden`: hide a section from everyone except these roles */
export const hiddenExcept =
  (...allowed: Role[]) =>
  ({ user }: { user: unknown }) =>
    !hasRole(user as PayloadRequest['user'], ...allowed)

export const anyone: Access = () => true

/** Visitors only see published documents. Staff see drafts too. */
export const publishedOrStaff: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

/** Agronomists write drafts. Only admins publish. Payload also hides the Publish button from this. */
const draftOnlyForAgronomist: Access = ({ req, data }) => {
  if (hasRole(req.user, 'admin')) return true
  return hasRole(req.user, 'agronomist') && data?._status !== 'published'
}

/**
 * Closes the other ways to change a live page: saving without `draft` edits the published
 * document directly, and can also unpublish it.
 */
export const agronomistSavesDraftsOnly: CollectionBeforeOperationHook = ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  if (overrideAccess || operation !== 'update' || !hasRole(req.user, 'agronomist')) return args
  if (!(args as { draft?: boolean }).draft) throw new Forbidden(req.t)
  return args
}

/** Access for pages the agronomist writes and the admin publishes */
export const reviewedContentAccess = {
  read: publishedOrStaff,
  create: draftOnlyForAgronomist,
  update: draftOnlyForAgronomist,
  delete: allow('admin'),
}

/**
 * Pages read the content on the server, so visitors never need the data API. Leaving it open lets
 * one crafted query keep the whole site busy. Public files do not come through here.
 */
const refuseVisitors = ({ overrideAccess, req }: { overrideAccess?: boolean; req: PayloadRequest }) => {
  if (req.payloadAPI === 'REST' && !req.user && !overrideAccess) throw new Forbidden(req.t)
}

export const staffOnlyApi: CollectionBeforeOperationHook = ({ args, operation, overrideAccess, req }) => {
  if (operation === 'read' || operation === 'count') refuseVisitors({ overrideAccess, req })
  return args
}

export const staffOnlyGlobalApi: GlobalBeforeOperationHook = ({ args, overrideAccess, req }) => {
  refuseVisitors({ overrideAccess, req })
  return args
}
