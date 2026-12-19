import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ApplicationForm } from '@/components/forms/ApplicationForm'
import { Icon } from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { whatsappLink } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import { getProducts, getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/become-a-distributor'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const seo = await getTranslations('seo')
  return pageMetadata({ locale, path: '/become-a-distributor', title: seo('register'), description: seo('register_text') })
}

export default async function BecomeDistributorPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, settings, products] = await Promise.all([getTranslations('ui'), getSettings(locale), getProducts(locale)])

  return (
    <>
      <PageHead title={t('reg_title')} text={t('reg_sub')} />
      <section className="sec pt0">
        <div className="wrap reg">
          <ApplicationForm products={products.map(({ id, name }) => ({ id, name }))} />
          <aside className="side-box card">
            <h2>{t('why_title')}</h2>
            <ul className="list">
              {(['why1', 'why2', 'why3', 'why4'] as const).map((key) => (
                <li key={key}>
                  <Icon name="check" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
            <h2>{t('steps_title')}</h2>
            <ol className="steps">
              {(['step1', 'step2', 'step3', 'step4'] as const).map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ol>
            <a
              className="btn btn-wa btn-block mt"
              href={whatsappLink(settings.whatsapp, t('wa_hello'))}
              target="_blank"
              rel="noopener"
            >
              <Icon name="wa" /> {t('or_wa')}
            </a>
          </aside>
        </div>
      </section>
    </>
  )
}
