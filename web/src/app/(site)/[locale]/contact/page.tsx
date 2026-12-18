import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Icon } from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { mapsPlace, phoneLink, whatsappLink } from '@/lib/format'
import { getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/contact'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await pageLocale(params)
  const t = await getTranslations('ui')
  return { title: t('contact_title'), description: t('contact_sub') }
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
  const [t, s] = await Promise.all([getTranslations('ui'), getSettings(locale)])
  const { lat, lng } = s.location ?? {}
  const map = typeof lat === 'number' && typeof lng === 'number' ? mapsPlace(lat, lng) : undefined

  return (
    <>
      <PageHead title={t('contact_title')} text={t('contact_sub')} />
      <section className="sec">
        <div className="wrap g3">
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
        </div>
      </section>
    </>
  )
}
