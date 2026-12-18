import createMiddleware from 'next-intl/middleware'

import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Everything except the admin panel, the API, Next.js internals and files
  matcher: '/((?!admin|api|_next|_vercel|.*\\..*).*)',
}
