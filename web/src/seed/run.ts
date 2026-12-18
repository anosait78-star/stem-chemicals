import { getPayload } from 'payload'

import config from '@payload-config'

import { seed } from '.'

// pnpm seed
const payload = await getPayload({ config })
const created = await seed(payload)
payload.logger.info(Object.keys(created).length ? { msg: 'Added', ...created } : 'Nothing to add')
process.exit(0)
