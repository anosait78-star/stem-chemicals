import createMiddleware from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'

import { routing } from './i18n/routing'

const site = createMiddleware(routing)
const THEME = 'payload-theme'

/**
 * The panel is light until someone picks dark in its menu, like the site. Without a saved choice
 * Payload would follow the device, so save "light" before the first page is drawn.
 */
function panel(request: NextRequest) {
  if (request.cookies.has(THEME)) return NextResponse.next()
  request.cookies.set(THEME, 'light')
  const response = NextResponse.next({ request: { headers: request.headers } })
  // Payload's own switch changes this cookie in the browser, so it cannot be httpOnly
  response.cookies.set(THEME, 'light', { path: '/', maxAge: 365 * 24 * 60 * 60, sameSite: 'lax' })
  return response
}

export default function proxy(request: NextRequest) {
  return /^\/admin(\/|$)/.test(request.nextUrl.pathname) ? panel(request) : site(request)
}

export const config = {
  // The admin panel, and the site without the API, Next.js internals and files
  matcher: ['/admin/:path*', '/((?!admin|api|_next|_vercel|.*\\..*).*)'],
}
