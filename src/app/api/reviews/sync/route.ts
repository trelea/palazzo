import { SyncGoogleReviews } from '@/lib/reviews'

const TOKEN = process.env.REVIEWS_SYNC_TOKEN

const BLOCK_MS = 60 * 60 * 1000
const blocked = new Map<string, number>()

let lastSuccessAt = 0

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 })
}

function notFound() {
  return Response.json({ error: 'Not Found' }, { status: 404 })
}

export async function POST(request: Request) {
  const ip = clientIp(request)
  const now = Date.now()
  const until = blocked.get(ip)
  if (until && until > now) {
    return Response.json(
      { error: 'Blocked due to unauthorized access. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((until - now) / 1000)) } },
    )
  }

  const auth = request.headers.get('authorization') ?? ''
  const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : ''
  if (!TOKEN || token !== TOKEN) {
    blocked.set(ip, now + BLOCK_MS)
    return unauthorized()
  }

  if (process.env.NODE_ENV === 'production') {
    if (now - lastSuccessAt < 60_000) {
      const retry = Math.ceil((60_000 - (now - lastSuccessAt)) / 1000)
      return Response.json(
        { error: 'Rate limited: one request per minute.' },
        { status: 429, headers: { 'Retry-After': String(retry) } },
      )
    }
    lastSuccessAt = now
  }

  const result = await SyncGoogleReviews()
  return Response.json({ ok: true, ...result })
}

// Mask supported methods: return 404 instead of 405.
export const GET = notFound
export const PUT = notFound
export const PATCH = notFound
export const DELETE = notFound
export const HEAD = notFound
export const OPTIONS = notFound
