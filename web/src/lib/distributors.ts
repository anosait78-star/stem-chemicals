import type { DistributorSummary } from '@/components/DistributorExplorer'
import type { Locale } from '@/i18n/routing'

import { getDistributors } from './site'

/** Only what a visitor needs leaves the server, and only distributors with a place on the map */
export async function distributorSummaries(locale: Locale): Promise<DistributorSummary[]> {
  return (await getDistributors(locale)).flatMap(
    ({ id, name, type, governorate, city, address, phone, whatsapp, location }) =>
      typeof location?.lat === 'number' && typeof location.lng === 'number'
        ? [
            {
              ...{ id, name, type, governorate, city, address, phone },
              whatsapp: whatsapp || phone,
              lat: location.lat,
              lng: location.lng,
            },
          ]
        : [],
  )
}
