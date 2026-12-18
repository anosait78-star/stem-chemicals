import { notFound } from 'next/navigation'

import { pageLocale } from '@/lib/site'

/** Any unknown address gets the translated 404 page */
export default async function UnknownPage({ params }: PageProps<'/[locale]/[...rest]'>) {
  await pageLocale(params)
  notFound()
}
