import { getPayload } from 'payload'

import config from '@payload-config'

import { showcase } from './showcase'

// pnpm showcase
const payload = await getPayload({ config })
const done = await showcase(payload)
payload.logger.info(Object.keys(done).length ? { msg: 'Done', ...done } : 'Nothing to do')
process.exit(0)
