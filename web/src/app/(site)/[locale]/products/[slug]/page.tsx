import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { QuoteButton } from '@/components/forms/QuoteButton'
import { Icon } from '@/components/Icon'
import { CropChip, NutrientChip, PageHead, Picture, ProductCard, SectionHead, vars } from '@/components/ui'
import { ELEMENTS } from '@/lib/elements'
import { whatsappLink } from '@/lib/format'
import { forms, methods, optionLabel, stages } from '@/lib/options'
import { pageMetadata } from '@/lib/seo'
import {
  getProduct,
  getProducts,
  getSettings,
  isLoaded,
  loaded,
  pageLocale,
  photo,
  publishedSlugs,
  summarize,
} from '@/lib/site'

type Props = PageProps<'/[locale]/products/[slug]'>

export const generateStaticParams = () => publishedSlugs('products')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params)
  const product = await getProduct((await params).slug, locale)
  if (!product) return {}
  const seo = await getTranslations('seo')
  return pageMetadata({
    locale,
    path: `/products/${product.slug}`,
    title: seo('product', { name: product.name }),
    description: product.description,
    custom: product.meta,
    image: photo(product.image, 'large')?.url,
  })
}

export default async function ProductPage({ params }: Props) {
  const locale = await pageLocale(params)
  const product = await getProduct((await params).slug, locale)
  if (!product) notFound()

  const [t, settings, products] = await Promise.all([getTranslations('ui'), getSettings(locale), getProducts(locale)])
  const related = products
    .filter((p) => p.id !== product.id && p.elementGroups.some((g) => product.elementGroups.includes(g)))
    .slice(0, 4)
  const crops = loaded(product.crops)
  const downloads = [
    { file: product.leaflet, icon: 'download', label: t('dl_leaflet') },
    { file: product.sds, icon: 'file', label: t('dl_sds') },
  ].flatMap(({ file, ...rest }) => (isLoaded(file) && file.url ? [{ ...rest, url: file.url }] : []))
  const separator = locale === 'ar' ? '، ' : ', '

  return (
    <>
      <PageHead title={product.name} crumbs={[{ label: t('nav_products'), href: '/products' }]}>
        <p className="h1-like">{product.name}</p>
      </PageHead>
      <section className="sec pt0">
        <div className="wrap">
          <div className="pd-top" style={vars({ '--c': product.color })}>
            <div className="pd-vis card">
              <Picture
                photo={photo(product.image, 'large')}
                icon="package"
                label={t('ph_product')}
                sizes="(max-width: 920px) 92vw, 540px"
                priority
              >
                <span className="grade">{product.grade}</span>
              </Picture>
            </div>
            <div className="pd-info">
              <div className="tags">
                {photo(product.image, 'large') && <span className="badge b-p ltr">{product.grade}</span>}
                <span className="badge b-p">{optionLabel(forms, product.form, locale)}</span>
                {product.methods.map((m) => (
                  <span className="badge" key={m}>
                    {optionLabel(methods, m, locale)}
                  </span>
                ))}
              </div>
              <h1>{product.name}</h1>
              <div className="nuts">
                {product.nutrients.map((n) => (
                  <NutrientChip key={n.element} element={n.element} percent={n.percent} />
                ))}
              </div>
              <p className="desc">{product.description}</p>
              <div className="pd-actions">
                <QuoteButton product={product.id} products={products.map(({ id, name }) => ({ id, name }))} />
                <a
                  className="btn btn-wa btn-lg"
                  href={whatsappLink(settings.whatsapp, t('wa_product') + product.name)}
                  target="_blank"
                  rel="noopener"
                >
                  <Icon name="wa" /> {t('wa_order')}
                </a>
              </div>
              {downloads.length > 0 && (
                <div className="pd-dl">
                  {downloads.map(({ url, icon, label }) => (
                    <a key={url} className="btn btn-o btn-sm" href={url} target="_blank" rel="noopener">
                      <Icon name={icon} /> {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="info-grid">
            <div className="ibox card rv">
              <h2>
                <Icon name="flask" /> {t('composition')}
              </h2>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>{t('element')}</th>
                    <th>{t('symbol')}</th>
                    <th>{t('percent')}</th>
                  </tr>
                </thead>
                <tbody>
                  {product.nutrients.map(({ element, percent }) => (
                    <tr key={element}>
                      <td>{ELEMENTS[element][locale]}</td>
                      <td>
                        <b className="ltr el-symbol" style={vars({ '--c': ELEMENTS[element].color })}>
                          {ELEMENTS[element].symbol}
                        </b>
                      </td>
                      <td>
                        <b className="ltr">{percent}%</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ibox card rv">
              <h2>
                <Icon name="package" /> {t('form_pack')}
              </h2>
              <dl className="kv">
                <dt>{t('form_l')}</dt>
                <dd>{optionLabel(forms, product.form, locale)}</dd>
                {product.packaging && (
                  <>
                    <dt>{t('pack_l')}</dt>
                    <dd>{product.packaging}</dd>
                  </>
                )}
                <dt>{t('methods_l')}</dt>
                <dd>{product.methods.map((m) => optionLabel(methods, m, locale)).join(separator)}</dd>
                <dt>{t('f_stage')}</dt>
                <dd>{product.stages.map((s) => optionLabel(stages, s, locale)).join(separator)}</dd>
              </dl>
            </div>
            {crops.length > 0 && (
              <div className="ibox card rv">
                <h2>
                  <Icon name="sprout" /> {t('suit_crops')}
                </h2>
                <div className="crop-chips">
                  {crops.map((crop) => (
                    <CropChip key={crop.slug} crop={crop} />
                  ))}
                </div>
              </div>
            )}
            {[
              { title: t('how_use'), icon: 'drop', mark: 'check', lines: product.usage?.map((u) => u.text) },
              { title: t('features'), icon: 'award', mark: 'check', lines: product.features?.map((f) => f.text) },
              {
                title: t('storage'),
                icon: 'alert',
                mark: 'alert',
                warn: true,
                lines: product.storage?.map((key) => t(`st_${key}`)),
              },
            ].map(
              ({ title, icon, mark, warn, lines }) =>
                lines &&
                lines.length > 0 && (
                  <div className={`ibox card rv ${warn ? 'warn' : ''}`} key={title}>
                    <h2>
                      <Icon name={icon} /> {title}
                    </h2>
                    <ul className="list">
                      {lines.map((line) => (
                        <li key={line}>
                          <Icon name={mark} />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="sec alt">
          <div className="wrap">
            <SectionHead title={t('related')} />
            <div className="g4">
              {related.map((p) => (
                <ProductCard key={p.slug} product={summarize(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
