import { NextResponse, type NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { withDevalonHeaders } from '@devalon.dev/credits/next'

const intlMiddleware = createMiddleware(routing)

const devalonConfig = {
  site_url: 'https://palazzoaesthetics.md',
  services: ['web_development', 'technical_seo', 'structured_data'] as const,
  contributions: ['developing', 'maintaining'] as const,
}

// Handles locale detection and prefixing. Hitting `/` redirects to the
// default locale (`/ro`), e.g. `/` → `/ro`, `/about` → `/ro/about`.
export default function middleware(request: NextRequest) {
  const response = intlMiddleware(request)
  const segment = request.nextUrl.pathname.split('/')[1]
  const locale = (['ro', 'ru', 'en'] as const).includes(segment as 'ro' | 'ru' | 'en')
    ? (segment as 'ro' | 'ru' | 'en')
    : 'en'
  return withDevalonHeaders(response, { ...devalonConfig, locale })
}

export const config = {
  // Run only on frontend paths. Exclude Payload (`/admin`, `/api`), the demo
  // `/my-route`, Next.js internals, and any request with a file extension
  // (favicon.ico, images, etc.) — otherwise the CMS routes would be rewritten
  // to `/ro/admin`, `/ro/api`, … and break.
  matcher: ['/((?!api|admin|my-route|_next|_vercel|.*\\..*).*)'],
}
