import { createDevalonSignalJwt } from '@devalon.dev/credits/signals'

export const dynamic = 'force-dynamic'

const PIXEL_ID = '3588900057949821'
const PROD_ORIGIN = 'https://palazzoaesthetics.md'
const DEV_ORIGIN = 'http://localhost:3000'

export async function GET() {
  const secret = process.env.DEVALON_SIGNING_SECRET
  if (!secret) {
    return new Response('Signing secret is not configured', { status: 500 })
  }

  const origin = process.env.NODE_ENV === 'development' ? DEV_ORIGIN : PROD_ORIGIN

  try {
    const jwt = await createDevalonSignalJwt({
      secret,
      pixel_id: PIXEL_ID,
      origin,
    })
    return new Response(jwt, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    // Keep the failure generic — no secret or token value in the response.
    return new Response('Could not mint token', { status: 500 })
  }
}
