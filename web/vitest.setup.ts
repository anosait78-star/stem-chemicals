import 'dotenv/config'

// Tests use their own database, so they never touch the content you are working on.
// Payload creates it on the first run.
const url = new URL(process.env.DATABASE_URL || '')
url.pathname = '/stem_test'
process.env.DATABASE_URL = url.toString()
