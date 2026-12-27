import type { Access, CollectionBeforeOperationHook, CollectionConfig, PayloadRequest } from 'payload'
import { APIError } from 'payload'

import { allow, allowField, hasRole, hiddenExcept } from '@/access'
import { groups, l } from '@/lib/labels'
import { roles } from '@/lib/options'
import { siteURL } from '@/lib/siteUrl'

const MIN_PASSWORD = 10

const adminOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  return hasRole(req.user, 'admin') || { id: { equals: req.user.id } }
}

const requireStrongPassword: CollectionBeforeOperationHook = ({ args, operation }) => {
  const password = (args as { data?: { password?: unknown } }).data?.password
  const setsPassword = ['create', 'update', 'resetPassword'].includes(operation)
  if (setsPassword && typeof password === 'string' && password && password.length < MIN_PASSWORD) {
    throw new APIError(
      `كلمة السر لازم تكون ${MIN_PASSWORD} حروف على الأقل · Password needs at least ${MIN_PASSWORD} characters`,
      400,
      undefined,
      true,
    )
  }
  return args
}

/** Someone must always be able to manage the site */
const assertAnotherAdmin = async (req: PayloadRequest, id: number | string) => {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { role: { equals: 'admin' }, id: { not_equals: id } },
    req,
  })
  if (!totalDocs) {
    throw new APIError('لازم يفضل مدير واحد على الأقل · At least one admin must remain', 400, undefined, true)
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: l('مستخدم', 'User'), plural: l('المستخدمين', 'Users') },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: groups.system,
    hidden: hiddenExcept('admin'),
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: siteURL.startsWith('https:') },
    forgotPassword: {
      generateEmailSubject: () => 'تغيير كلمة السر · Reset your password — STEM Chemicals',
      // The address comes from our settings, never from the request, so nobody can aim this link elsewhere
      generateEmailHTML: (args) => {
        const link = `${siteURL}/admin/reset/${args?.token}`
        return `<div dir="rtl">
<p>وصلنا طلب لتغيير كلمة سر حسابك في لوحة تحكم استيم كيميكالز. الرابط شغال لمدة ساعة:</p>
<p><a href="${link}">${link}</a></p>
<p>لو مش إنت اللي طلبت، تجاهل الرسالة. كلمة السر مش هتتغير.</p>
</div>
<div dir="ltr"><p>Use the link above to reset your admin password. It works for one hour. If you did not ask for this, ignore this email.</p></div>`
      },
    },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    read: adminOrSelf,
    create: allow('admin'),
    update: adminOrSelf,
    delete: allow('admin'),
    unlock: allow('admin'),
  },
  hooks: {
    beforeOperation: [requireStrongPassword],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (!totalDocs) data.role = 'admin' // the first account manages the site
        } else if (originalDoc?.role === 'admin' && data.role && data.role !== 'admin') {
          await assertAnotherAdmin(req, originalDoc.id)
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const user = await req.payload.findByID({ collection: 'users', id, req })
        if (user.role === 'admin') await assertAnotherAdmin(req, id)
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: l('الاسم', 'Name') },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'sales',
      options: roles,
      label: l('الدور', 'Role'),
      admin: { components: { Cell: '/components/admin/PillCell#PillCell' } },
      access: { create: allowField('admin'), update: allowField('admin') },
    },
  ],
}
