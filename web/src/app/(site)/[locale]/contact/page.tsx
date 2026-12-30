import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { FactoryMap } from '@/components/FactoryMap'
import { ContactForm } from '@/components/forms/ContactForm'
import { Icon } from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { mapsPlace, phoneLink, whatsappLink } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/contact'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  return pageMetadata({ locale, path: '/contact', title: seo('contact'), description: seo('contact_text') })
}

function Item({ icon, label, children, href }: { icon: string; label: string; children: ReactNode; href?: string }) {
  const content = (
    <>
      <span className="c-ic">
        <Icon name={icon} />
      </span>
      <span>
        <small>{label}</small>
        {children}
      </span>
    </>
  )
  if (!href) return <div className="ci card">{content}</div>
  const external = href.startsWith('https') ? { target: '_blank', rel: 'noopener' } : {}
  return (
    <a className="ci card" href={href} {...external}>
      {content}
    </a>
  )
}

export default async function ContactPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, site, s] = await Promise.all([getTranslations('ui'), getTranslations('site'), getSettings(locale)])
  const { lat, lng } = s.location ?? {}
  const place = typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : null
  const map = place ? mapsPlace(place.lat, place.lng) : undefined

  return (
    <>
      <PageHead title={t('contact_title')} text={t('contact_sub')} />
      <section className="sec">
        <div className="wrap contact">
          <div>
            <div className="cinfo">
          <Item icon="phone" label={t('phone_l')} href={phoneLink(s.phone)}>
            <b className="ltr">{s.phone}</b>
          </Item>
          {s.hotline && (
            <Item icon="phone" label={t('hotline_l')} href={phoneLink(s.hotline)}>
              <b className="ltr">{s.hotline}</b>
            </Item>
          )}
          <Item icon="wa" label={t('wa_l')} href={whatsappLink(s.whatsapp, t('wa_hello'))}>
            <b className="ltr">+{s.whatsapp}</b>
          </Item>
          <Item icon="mail" label={t('email_l')} href={`mailto:${s.email}`}>
            <b>{s.email}</b>
          </Item>
          <Item icon="pin" label={t('address_l')} href={map}>
            <b>{s.address}</b>
            {map && <span className="link small">{t('map_open')}</span>}
          </Item>
          {s.hours && (
            <Item icon="clock" label={t('hours_l')}>
              <b>{s.hours}</b>
            </Item>
          )}
          {s.taxNumber && (
            <Item icon="file" label={t('tax_l')}>
              <b className="ltr">{s.taxNumber}</b>
            </Item>
          )}
          {s.commercialRegister && (
            <Item icon="shield" label={t('register_l')}>
              <b>
                <bdi>{s.commercialRegister}</bdi>
              </b>
            </Item>
          )}
            </div>
            {place && <FactoryMap name={site('name')} address={s.address} {...place} />}
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  )
}
