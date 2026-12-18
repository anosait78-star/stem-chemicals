'use client'

import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'
import { distributorTypes, governorates } from '@/lib/options'

import { useSiteLocale } from '../ui'
import { Field, FileField, RadioField, SelectField, SiteForm, TextArea, TextField } from './SiteForm'

export type ProductOption = { id: number; name: string }

export function ApplicationForm({ products }: { products: ProductOption[] }) {
  const t = useTranslations('ui')
  const locale = useSiteLocale()

  return (
    <div className="form card">
      <SiteForm
        name="application"
        submitLabel={t('submit_req')}
        success={(reference, again) => (
          <>
            <h2>{t('ok_title')}</h2>
            <p className="muted">{t('ok_text')}</p>
            <p className="ref">
              {t('ref_no')}: <span className="ltr">{reference}</span>
            </p>
            <div className="btns centered">
              <Link className="btn btn-p" href="/">
                {t('back_home')}
              </Link>
              <button type="button" className="btn btn-o" onClick={again}>
                {t('new_req')}
              </button>
            </div>
          </>
        )}
      >
        <div className="fsec">
          <div className="fsec-h">
            <span className="n">1</span>
            <h2>{t('reg_s1')}</h2>
          </div>
          <div className="fgrid">
            <TextField name="fullName" label={t('fullName')} placeholder={t('ph_fullName')} autoComplete="name" required />
            <TextField name="company" label={t('company')} placeholder={t('ph_company')} autoComplete="organization" required />
            <RadioField
              name="type"
              label={t('reqType')}
              required
              full
              options={distributorTypes.map((o) => ({
                value: o.value,
                label: o.label[locale],
                icon: o.value === 'agent' ? 'award' : 'store',
              }))}
            />
            <SelectField
              name="governorate"
              label={t('gov')}
              placeholder={t('choose_gov')}
              required
              options={governorates.map((o) => ({ value: o.value, label: o.label[locale] }))}
            />
            <TextField name="city" label={t('city')} placeholder={t('ph_city')} required />
            <TextField name="address" label={t('address')} placeholder={t('ph_address')} autoComplete="street-address" required full />
            <TextField
              name="mobile"
              label={t('mobile')}
              placeholder="01xxxxxxxxx"
              hint={t('mobile_hint')}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              required
            />
          </div>
        </div>
        <div className="fsec">
          <div className="fsec-h">
            <span className="n">2</span>
            <h2>{t('reg_s2')}</h2>
          </div>
          <div className="fgrid">
            <TextField name="email" label={t('email')} placeholder="name@example.com" type="email" autoComplete="email" dir="ltr" />
            <TextField name="yearsOfExperience" label={t('years')} inputMode="numeric" />
            <FileField name="commercialRegister" label={t('crFile')} />
            <FileField name="taxCard" label={t('taxFile')} />
            <TextField name="monthlyTons" label={t('qty')} inputMode="decimal" />
            <RadioField
              name="hasWarehouse"
              label={t('warehouse')}
              options={[
                { value: 'yes', label: t('yes'), icon: 'check' },
                { value: 'no', label: t('no'), icon: 'close' },
              ]}
            />
            <Field name="products" label={t('interested')} full group>
              {() => (
                <div className="chips">
                  {products.map((p) => (
                    <label className="chip" key={p.id}>
                      <input type="checkbox" name="products" value={p.id} />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </Field>
            <TextArea name="notes" label={t('notes')} placeholder={t('ph_notes')} maxLength={2000} />
          </div>
        </div>
      </SiteForm>
    </div>
  )
}
