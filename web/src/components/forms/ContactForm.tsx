'use client'

import { useTranslations } from 'next-intl'

import { Icon } from '../Icon'
import { SelectField, SiteForm, TextArea, TextField } from './SiteForm'

export function ContactForm() {
  const t = useTranslations('ui')
  return (
    <div className="form card">
      <h2 className="form-title">
        <Icon name="mail" /> {t('send_msg')}
      </h2>
      <SiteForm
        name="contact"
        submitLabel={t('send')}
        success={(_, again) => (
          <>
            <h2>{t('msg_sent')}</h2>
            <button type="button" className="btn btn-o mt" onClick={again}>
              {t('send_another')}
            </button>
          </>
        )}
      >
        <div className="fgrid">
          <TextField name="name" label={t('fullName')} placeholder={t('ph_fullName')} autoComplete="name" required />
          <TextField
            name="mobile"
            label={t('mobile')}
            placeholder="01xxxxxxxxx"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            required
          />
          <TextField name="email" label={t('email')} placeholder="name@example.com" type="email" autoComplete="email" dir="ltr" full />
          <SelectField
            name="subject"
            label={t('subject')}
            full
            defaultValue={t('subj1')}
            options={(['subj1', 'subj2', 'subj3', 'subj4'] as const).map((key) => ({ value: t(key), label: t(key) }))}
          />
          <TextArea name="message" label={t('message')} placeholder={t('ph_message')} required maxLength={5000} />
        </div>
      </SiteForm>
    </div>
  )
}
