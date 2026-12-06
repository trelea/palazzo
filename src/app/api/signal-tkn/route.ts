import { createDevalonSignalJwt } from '@devalon.dev/credits/signals'
import { TRACKING, signalOrigin } from '@/lib/tracking/config'

export const dynamic = 'force-dynamic'

export async function GET() {
  const secret = process.env.DEVALON_SIGNING_SECRET
  if (!secret) {
    return new Response('Signing secret is not configured', { status: 500 })
  }

  try {
    const jwt = await createDevalonSignalJwt({
      secret,
      pixel_id: TRACKING.metaPixelId,
      origin: signalOrigin(),
    })
    return new Response(jwt, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    // Keep the failure generic — no secret or token value in the response.
    return new Response('Could not mint token', { status: 500 })
  }
}
