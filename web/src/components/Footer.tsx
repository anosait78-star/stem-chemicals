import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { phoneLink, whatsappLink } from '@/lib/format'
import { getProducts, getSettings } from '@/lib/site'

import { Icon } from './Icon'

const LINKS = [
  ['about', '/about'],
  ['products', '/products'],
  ['crops', '/crops'],
  ['deficiencies', '/deficiencies'],
  ['distributors', '/distributors'],
  ['register', '/become-a-distributor'],
  ['quality', '/quality'],
  ['news', '/news'],
  ['contact', '/contact'],
  ['privacy', '/privacy'],
] as const

const SOCIAL = [
  ['facebook', 'fb', 'Facebook'],
  ['instagram', 'ig', 'Instagram'],
  ['youtube', 'yt', 'YouTube'],
  ['linkedin', 'in', 'LinkedIn'],
] as const

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations('ui')
  const site = await getTranslations('site')
  const [settings, products] = await Promise.all([getSettings(locale), getProducts(locale)])
  const social = SOCIAL.filter(([key]) => settings.social?.[key])

  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div>
          <Image src="/brand/logo-dark.png" alt={site('name')} width={102} height={64} style={{ width: 'auto' }} />
          <p>{t('footer_about', { year: String(settings.stats.founded) })}</p>
          {social.length > 0 && (
            <div className="soc">
              {social.map(([key, icon, label]) => (
                <a key={key} href={settings.social![key]!} aria-label={label} target="_blank" rel="noopener">
                  <Icon name={icon} />
                </a>
              ))}
            </div>
          )}
        </div>
        <nav aria-label={t('quick_links')}>
          <h2>{t('quick_links')}</h2>
          <ul>
            {LINKS.map(([key, href]) => (
              <li key={key}>
                <Link href={href}>{t(`nav_${key}`)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('our_products')}>
          <h2>{t('our_products')}</h2>
          <ul>
            {products.slice(0, 8).map((product) => (
              <li key={product.slug}>
                <Link href={`/products/${product.slug}`}>{product.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{t('contact_us')}</h2>
          <ul className="cl">
            <li>
              <Icon name="phone" />
              <a className="ltr" href={phoneLink(settings.phone)}>
                {settings.phone}
              </a>
            </li>
            <li>
              <Icon name="wa" />
              <a className="ltr" href={whatsappLink(settings.whatsapp, t('wa_hello'))} target="_blank" rel="noopener">
                +{settings.whatsapp}
              </a>
            </li>
            <li>
              <Icon name="mail" />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </li>
            <li>
              <Icon name="pin" />
              <span>{settings.address}</span>
            </li>
            {settings.hours && (
              <li>
                <Icon name="clock" />
                <span>{settings.hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="wrap ftr-bot">
        <span>
          © {new Date().getFullYear()} {site('name')} — {t('rights')}
        </span>
        {(settings.taxNumber || settings.commercialRegister) && (
          <span className="ftr-legal">
            {settings.taxNumber && (
              <span>
                {t('tax_l')}: <bdi>{settings.taxNumber}</bdi>
              </span>
            )}
            {settings.commercialRegister && (
              <span>
                {t('register_l')}: <bdi>{settings.commercialRegister}</bdi>
              </span>
            )}
          </span>
        )}
      </div>
    </footer>
  )
}
