'use client'

import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

import { governorates } from '@/lib/options'

import { Icon } from '../Icon'
import { useSiteLocale } from '../ui'
import type { ProductOption } from './ApplicationForm'
import { SelectField, SiteForm, TextArea, TextField } from './SiteForm'

export function QuoteButton({ product, products }: { product: number; products: ProductOption[] }) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()
  const dialog = useRef<HTMLDialogElement>(null)
  // The form is created when the dialog opens, so its bot check does not load on every product page
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="btn btn-p btn-lg"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        <Icon name="tag" /> {t('quote')}
      </button>
      <dialog
        ref={dialog}
        className="quote card"
        aria-labelledby="quote-title"
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div className="quote-in">
          <button type="button" className="icon-btn mclose" onClick={() => dialog.current?.close()} aria-label={t('close')}>
            <Icon name="close" />
          </button>
          <h2 id="quote-title">{t('quote_title')}</h2>
          <p className="muted">{t('quote_sub')}</p>
          {open && (
            <SiteForm
              name="quote"
              submitLabel={t('quote')}
              success={() => (
                <>
                  <h2>{t('quote_ok')}</h2>
                  <button type="button" className="btn btn-p mt" onClick={() => dialog.current?.close()}>
                    {t('close')}
                  </button>
                </>
              )}
            >
              <div className="fgrid">
                <SelectField
                  name="product"
                  label={t('product_l')}
                  full
                  required
                  defaultValue={String(product)}
                  options={products.map((p) => ({ value: String(p.id), label: p.name }))}
                />
                <TextField name="name" label={t('fullName')} autoComplete="name" required />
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
                <TextField name="tons" label={t('qty_t')} inputMode="decimal" />
                <SelectField
                  name="governorate"
                  label={t('gov')}
                  placeholder={t('choose_gov')}
                  options={governorates.map((o) => ({ value: o.value, label: o.label[locale] }))}
                />
                <TextField name="email" label={t('email')} type="email" autoComplete="email" dir="ltr" full />
                <TextArea name="message" label={t('notes')} maxLength={5000} />
              </div>
            </SiteForm>
          )}
        </div>
      </dialog>
    </>
  )
}
