import type { Payload } from 'payload'

import type { Locale } from '@/i18n/routing'
import type { Application, Message } from '@/payload-types'

import { distributorTypes, governorates, optionLabel } from './options'

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:30000'

/** Plain text only, so nothing a visitor types can become a link or markup in the email */
const lines = (rows: [string, unknown][]) =>
  rows
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n')

async function send(payload: Payload, message: { to: string; subject: string; text: string; replyTo?: string }) {
  try {
    await payload.sendEmail(message)
  } catch (error) {
    // The request is already saved in the panel, so a mail problem must not fail it
    payload.logger.error({ err: error, msg: `Could not send "${message.subject}"` })
  }
}

const salesAddress = async (payload: Payload) => {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  return settings.salesEmail || settings.email
}

export async function notifyApplication(payload: Payload, application: Application, locale: Locale) {
  await send(payload, {
    to: await salesAddress(payload),
    replyTo: application.email || undefined,
    subject: `طلب موزع جديد ${application.reference} — ${application.company}`,
    text: `${lines([
      ['رقم الطلب', application.reference],
      ['الاسم', application.fullName],
      ['الشركة', application.company],
      ['النوع', optionLabel(distributorTypes, application.type, 'ar')],
      ['المحافظة', optionLabel(governorates, application.governorate, 'ar')],
      ['المدينة', application.city],
      ['الموبايل', application.mobile],
      ['الإيميل', application.email],
    ])}\n\nراجع الطلب:\n${siteURL}/admin/collections/applications/${application.id}`,
  })

  if (!application.email) return
  await send(
    payload,
    locale === 'ar'
      ? {
          to: application.email,
          subject: `استلمنا طلبك ${application.reference} — استيم كيميكالز`,
          text: `أهلاً ${application.fullName}،\n\nاستلمنا طلبك ورقمه ${application.reference}. فريق المبيعات هيراجعه ويتواصل معاك.\n\nاستيم كيميكالز`,
        }
      : {
          to: application.email,
          subject: `We received your request ${application.reference} — STEM Chemicals`,
          text: `Hello ${application.fullName},\n\nWe received your request. Its number is ${application.reference}. Our sales team will review it and contact you.\n\nSTEM Chemicals`,
        },
  )
}

export async function notifyMessage(payload: Payload, message: Message) {
  const quote = message.kind === 'quote'
  const product = typeof message.product === 'object' ? message.product?.name : undefined
  await send(payload, {
    to: await salesAddress(payload),
    replyTo: message.email || undefined,
    subject: quote ? `طلب عرض سعر — ${product ?? message.name}` : `رسالة من الموقع — ${message.subject}`,
    text: `${lines([
      ['الاسم', message.name],
      ['الموبايل', message.mobile],
      ['الإيميل', message.email],
      ['المنتج', product],
      ['الكمية (طن)', message.tons],
      ['المحافظة', message.governorate && optionLabel(governorates, message.governorate, 'ar')],
      ['الموضوع', message.subject],
    ])}\n\n${message.message ?? ''}\n\n${siteURL}/admin/collections/messages/${message.id}`,
  })
}
