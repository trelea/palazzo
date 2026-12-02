import { getLocale } from 'next-intl/server'

import { DevalonJsonLd } from '@devalon.dev/credits/next'

import { SITE_URL, SITE_NAME, localePath } from '@/lib/seo'

/**
 * Server-rendered Devalon attribution for one page URL. Render exactly once
 * per final URL (the package forbids duplicates). `path` is the locale-agnostic
 * route path, e.g. `/`, `/about-us`, `/news/42`.
 */
export async function DevalonAttribution({ path }: { path: string }) {
  const locale = await getLocale()
  return (
    <DevalonJsonLd
      site_url={SITE_URL}
      site_name={SITE_NAME}
      in_language={locale as 'ro' | 'ru' | 'en'}
      page_url={`${SITE_URL}${localePath(locale, path)}`}
      client_entity_id={`${SITE_URL}/#business`}
      services={['web_development', 'technical_seo', 'structured_data']}
      contributions={['developing', 'maintaining']}
    />
  )
}
