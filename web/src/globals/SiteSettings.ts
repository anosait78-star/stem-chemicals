import type { FieldHook, GlobalConfig, TextField, TextFieldSingleValidation } from 'payload'

import { allow, allowField, anyone, hiddenExcept } from '@/access'
import { linesField, locationField } from '@/fields'
import { groups, l } from '@/lib/labels'
import { toLatinDigits, whatsappNumber } from '@/lib/phone'
import { refreshAfterGlobal } from '@/lib/revalidate'

const internationalNumber: TextFieldSingleValidation = (value) =>
  /^[1-9]\d{9,14}$/.test(whatsappNumber(value || '')) ||
  'اكتب رقم الموبايل زي 01012345678، أو بكود الدولة لو من بره مصر · Type it like 01012345678, or with the country code'

/** Saves a tidy value whatever way it was typed */
const tidy =
  (change: (value: string) => string): FieldHook =>
  ({ value }) =>
    typeof value === 'string' ? change(value.trim()) : value

const taxDigits = (value: string) => toLatinDigits(value).replace(/[\s-]/g, '')

const taxNumber: TextFieldSingleValidation = (value) =>
  !value ||
  /^\d{9}$/.test(taxDigits(value)) ||
  'رقم التسجيل الضريبي 9 أرقام، زي 123-456-789 · The tax registration number has 9 digits'

const httpsLink: TextFieldSingleValidation = (value) =>
  !value || /^https:\/\//.test(value) || 'الرابط لازم يبدأ بـ https · The link must start with https'

/** These end up in the page code, so only the exact shapes Google uses are accepted */
const googleCode: TextFieldSingleValidation = (value) =>
  !value || /^[\w-]{20,100}$/.test(value) || 'انسخ الكود اللي جوه content بس · Copy only the code inside content'

const analyticsCode: TextFieldSingleValidation = (value) =>
  !value || /^G-[A-Z0-9]{4,20}$/.test(value) || 'زي G-XXXXXXXXXX · Like G-XXXXXXXXXX'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: l('إعدادات الموقع', 'Site settings'),
  admin: { group: groups.system, hidden: hiddenExcept('admin') },
  access: { read: anyone, update: allow('admin') },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('التواصل', 'Contact'),
          fields: [
            { name: 'phone', type: 'text', required: true, label: l('التليفون', 'Phone') },
            { name: 'hotline', type: 'text', label: l('الخط الساخن', 'Hotline') },
            {
              name: 'whatsapp',
              type: 'text',
              required: true,
              validate: internationalNumber,
              hooks: { beforeValidate: [tidy(whatsappNumber)] },
              label: l('واتساب', 'WhatsApp'),
              admin: { description: l('اكتبه عادي زي 01012345678.', 'Type it as usual, like 01012345678.') },
            },
            { name: 'email', type: 'email', required: true, label: l('الإيميل', 'Email') },
            {
              name: 'salesEmail',
              type: 'email',
              label: l('إيميل استلام الطلبات', 'Email that receives requests'),
              access: { read: allowField('admin') },
              admin: {
                description: l(
                  'الطلبات والرسايل بتتبعت هنا. مش بيظهر في الموقع. لو فاضي بتتبعت للإيميل العام.',
                  'Requests and messages go here. Never shown on the site. If empty, the public email is used.',
                ),
              },
            },
            { name: 'address', type: 'text', localized: true, required: true, label: l('العنوان', 'Address') },
            { name: 'hours', type: 'text', localized: true, label: l('مواعيد العمل', 'Working hours') },
            {
              type: 'row',
              fields: [
                {
                  name: 'taxNumber',
                  type: 'text',
                  validate: taxNumber,
                  hooks: { beforeValidate: [tidy((value) => taxDigits(value).replace(/^(\d{3})(\d{3})(\d{3})$/, '$1-$2-$3'))] },
                  label: l('الرقم الضريبي', 'Tax number'),
                  admin: { description: l('بيظهر في الموقع. سيبه فاضي علشان يختفي.', 'Shown on the site. Leave it empty to hide it.') },
                },
                {
                  name: 'commercialRegister',
                  type: 'text',
                  maxLength: 60,
                  hooks: { beforeValidate: [tidy(toLatinDigits)] },
                  label: l('السجل التجاري', 'Commercial register'),
                  admin: { description: l('بيظهر في الموقع. سيبه فاضي علشان يختفي.', 'Shown on the site. Leave it empty to hide it.') },
                },
              ],
            },
            locationField,
            {
              name: 'social',
              type: 'group',
              label: l('السوشيال', 'Social links'),
              fields: ['facebook', 'instagram', 'youtube', 'linkedin'].map(
                (name): TextField => ({ name, type: 'text', validate: httpsLink }),
              ),
            },
          ],
        },
        {
          name: 'stats',
          label: l('أرقام الرئيسية', 'Home page numbers'),
          fields: [
            { name: 'founded', type: 'number', required: true, label: l('سنة التأسيس', 'Founded') },
            { name: 'years', type: 'number', required: true, label: l('سنين الخبرة', 'Years of experience') },
            { name: 'capacity', type: 'number', required: true, label: l('الطاقة الإنتاجية (طن في السنة)', 'Capacity (tons per year)') },
            { name: 'governorates', type: 'number', required: true, label: l('عدد المحافظات', 'Governorates covered') },
          ],
        },
        {
          label: l('جوجل', 'Google'),
          fields: [
            {
              name: 'googleVerification',
              type: 'text',
              validate: googleCode,
              label: l('كود تأكيد Search Console', 'Search Console verification code'),
              admin: {
                description: l(
                  'من Search Console اختار طريقة "HTML tag" وانسخ اللي جوه content بس.',
                  'In Search Console choose "HTML tag" and copy only what is inside content.',
                ),
              },
            },
            {
              name: 'analyticsId',
              type: 'text',
              validate: analyticsCode,
              label: l('رقم Google Analytics', 'Google Analytics ID'),
              admin: {
                description: l(
                  'بيبدأ بـ G-. لو فاضي، الموقع ما بيعدّش الزيارات.',
                  'Starts with G-. If empty, visits are not counted.',
                ),
              },
            },
          ],
        },
        {
          name: 'about',
          label: l('عن المصنع', 'About'),
          fields: [
            { name: 'storyTitle', type: 'text', localized: true, label: l('عنوان القصة', 'Story title') },
            linesField('story', 'فقرات القصة', 'Story paragraphs'),
            { name: 'storyImage', type: 'upload', relationTo: 'media', label: l('صورة القصة', 'Story photo') },
            {
              name: 'timeline',
              type: 'array',
              label: l('محطات المصنع', 'Timeline'),
              fields: [
                { name: 'year', type: 'number', required: true, label: l('السنة', 'Year') },
                { name: 'text', type: 'text', localized: true, required: true, label: l('الحدث', 'Event') },
              ],
            },
            { name: 'vision', type: 'textarea', localized: true, label: l('الرؤية', 'Vision') },
            { name: 'mission', type: 'textarea', localized: true, label: l('الرسالة', 'Mission') },
            {
              name: 'chairman',
              type: 'group',
              label: l('كلمة رئيس مجلس الإدارة', "Chairman's message"),
              fields: [
                { name: 'name', type: 'text', localized: true, label: l('الاسم', 'Name') },
                { name: 'title', type: 'text', localized: true, label: l('المنصب', 'Title') },
                { name: 'message', type: 'textarea', localized: true, label: l('الكلمة', 'Message') },
                { name: 'photo', type: 'upload', relationTo: 'media', label: l('الصورة', 'Photo') },
              ],
            },
            {
              name: 'productionLines',
              type: 'array',
              label: l('خطوط الإنتاج', 'Production lines'),
              fields: [
                { name: 'name', type: 'text', localized: true, required: true, label: l('الاسم', 'Name') },
                { name: 'text', type: 'text', localized: true, required: true, label: l('الوصف', 'Description') },
                { name: 'capacity', type: 'number', required: true, label: l('الطاقة (طن في السنة)', 'Capacity (tons per year)') },
                {
                  name: 'icon',
                  type: 'select',
                  required: true,
                  options: ['layers', 'flask', 'drop', 'package'],
                  label: l('الأيقونة', 'Icon'),
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
