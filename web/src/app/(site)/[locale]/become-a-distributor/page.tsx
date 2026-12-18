import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { Icon } from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { phoneLink, whatsappLink } from '@/lib/format'
import { getSettings, pageLocale } from '@/lib/site'

type Props = PageProps<'/[locale]/become-a-distributor'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await pageLocale(params)
  const t = await getTranslations('ui')
  return { title: t('reg_title'), description: t('reg_sub') }
}

// Phase 4 puts the application form here. Until then the page leads to WhatsApp and the phone.
export default async function BecomeDistributorPage({ params }: Props) {
  const locale = await pageLocale(params)
  const [t, settings] = await Promise.all([getTranslations('ui'), getSettings(locale)])

  return (
    <>
      <PageHead title={t('reg_title')} text={t('reg_sub')} />
      <section className="sec">
        <div className="wrap g2">
          <div className="ibox card">
            <h2>
              <Icon name="award" /> {t('why_title')}
            </h2>
            <ul className="list">
              {(['why1', 'why2', 'why3', 'why4'] as const).map((key) => (
                <li key={key}>
                  <Icon name="check" />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="ibox card">
            <h2>
              <Icon name="handshake" /> {t('steps_title')}
            </h2>
            <ol className="steps">
              {(['step1', 'step2', 'step3', 'step4'] as const).map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ol>
          </div>
        </div>
        <div className="wrap mt">
          <div className="cta-box">
            <div>
              <h2>{t('reg_start')}</h2>
              <p>{t('reg_start_t')}</p>
            </div>
            <div className="btns">
              <a
                className="btn btn-wa btn-lg"
                href={whatsappLink(settings.whatsapp, t('wa_register'))}
                target="_blank"
                rel="noopener"
              >
                <Icon name="wa" /> {t('whatsapp')}
              </a>
              <a className="btn btn-ghost btn-lg" href={phoneLink(settings.phone)}>
                <Icon name="phone" /> {t('call')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
