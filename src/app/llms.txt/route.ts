import { devalonLlmsTxtResponse } from '@devalon.dev/credits/next'

export const dynamic = 'force-static'

export function GET() {
  return devalonLlmsTxtResponse({
    site_url: 'https://palazzoaesthetics.md',
    site_name: 'Palazzo Aesthetics',
    description: 'Clinică de fitoestetică și fitoterapie în Chișinău — îngrijire pentru corp și minte.',
    services: ['web_development', 'technical_seo', 'structured_data'],
    contributions: ['developing', 'maintaining'],
  })
}
