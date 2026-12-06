import { devalonHumansTxtResponse } from '@devalon.dev/credits/next'

export const dynamic = 'force-static'

export function GET() {
  return devalonHumansTxtResponse({
    site_url: 'https://palazzoaesthetics.md',
    site_name: 'Palazzo Aesthetics',
    services: ['web_development', 'technical_seo', 'structured_data'],
    contributions: ['developing', 'maintaining'],
  })
}
