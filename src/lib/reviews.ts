import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Review } from '@/payload-types'
import { clampRating } from '@/lib/review-format'

type SerpUser = {
  name?: string
  thumbnail?: string
}

type SerpReview = {
  review_id?: string
  link?: string
  rating?: number
  user?: SerpUser
  snippet?: string
  extracted_snippet?: {
    original?: string
    translated?: string
  }
  details?: Record<string, unknown>
}

type SerpResponse = {
  reviews?: SerpReview[]
  serpapi_pagination?: {
    next_page_token?: string
  }
}

const MAX_PAGES = 50

function envOrThrow(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required env var: ${name}`)
  return value
}

async function fetchReviews(hl: string): Promise<SerpReview[]> {
  const apiKey = envOrThrow('SERPAPI_API_KEY')
  const placeId = envOrThrow('PALAZZO_PLACE_ID')

  const all: SerpReview[] = []
  let nextToken: string | undefined
  let page = 0

  while (page < MAX_PAGES) {
    const params = new URLSearchParams({
      engine: 'google_maps_reviews',
      place_id: placeId,
      api_key: apiKey,
      hl,
    })
    if (nextToken) params.set('next_page_token', nextToken)

    const res = await fetch(`https://serpapi.com/search.json?${params.toString()}`)
    if (!res.ok) {
      throw new Error(`SerpAPI request failed (${res.status}) for hl=${hl}`)
    }

    const data = (await res.json()) as SerpResponse
    if (Array.isArray(data.reviews)) all.push(...data.reviews)

    nextToken = data.serpapi_pagination?.next_page_token
    if (!nextToken) break
    page += 1
  }

  return all
}

function formatDetails(details: Record<string, unknown>): string[] {
  return Object.entries(details).map(([key, value]) => `${key}: ${String(value)}`)
}

function extractText(review: SerpReview | null | undefined): string | string[] {
  if (!review) return 'No review text'

  const translated = review.extracted_snippet?.translated
  const original = review.extracted_snippet?.original
  const snippet = review.snippet
  const details = review.details ? formatDetails(review.details) : []

  const hasText = Boolean(translated || original || snippet)

  // When a review carries only structured details (no written text), store the
  // details as a list of "key: value" entries instead of an inline string.
  if (!hasText && details.length > 0) {
    return details
  }

  const pieces: string[] = []
  if (translated) pieces.push(translated)
  else if (original) pieces.push(original)
  else if (snippet) pieces.push(snippet)

  const detailsString = details.join('\n')
  if (detailsString && pieces[pieces.length - 1] !== detailsString) {
    pieces.push(detailsString)
  }

  if (pieces.length === 0) pieces.push('No review text')
  return pieces.join('\n')
}

export async function SyncGoogleReviews(): Promise<{
  fetched: number
  created: number
  skipped: number
}> {
  const [enReviews, roReviews, ruReviews] = await Promise.all([
    fetchReviews('en'),
    fetchReviews('ro'),
    fetchReviews('ru'),
  ])

  type Entry = {
    id: string
    en?: SerpReview
    ro?: SerpReview
    ru?: SerpReview
    sample?: SerpReview
  }

  const byId = new Map<string, Entry>()

  const index = (reviews: SerpReview[], lang: 'en' | 'ro' | 'ru') => {
    for (const review of reviews) {
      if (!review.review_id) continue
      if (!byId.has(review.review_id)) {
        byId.set(review.review_id, { id: review.review_id })
      }
      const entry = byId.get(review.review_id)!
      entry[lang] = review
      if (!entry.sample) entry.sample = review
    }
  }

  index(enReviews, 'en')
  index(roReviews, 'ro')
  index(ruReviews, 'ru')

  const payload = await getPayload({ config: configPromise })

  let skipped = 0
  const toCreate: Array<{
    platform: 'Google'
    platform_id: string
    platform_url?: string
    customer_name: string
    customer_thumb: string
    customer_rate: number
    ro: string | string[]
    ru: string | string[]
    en: string | string[]
    hidden: boolean
  }> = []

  for (const entry of byId.values()) {
    const sample = entry.en ?? entry.ro ?? entry.ru
    if (!sample) continue

    const platformId = entry.id

    const existing = await payload.find({
      collection: 'reviews',
      where: {
        and: [{ platform: { equals: 'Google' } }, { platform_id: { equals: platformId } }],
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      const existingDoc = existing.docs[0]
      const data: Record<string, unknown> = {}
      if (!existingDoc.platform_url && sample.link?.trim()) {
        data.platform_url = sample.link.trim()
      }
      // Backfill the new line-based detail formatting for rows imported with the
      // old "; "-joined single-line details.
      const needsRelist = (value: unknown) =>
        typeof value === 'string' && value.includes('; ')
      if (needsRelist(existingDoc.ro)) data.ro = extractText(entry.ro ?? sample)
      if (needsRelist(existingDoc.ru)) data.ru = extractText(entry.ru ?? sample)
      if (needsRelist(existingDoc.en)) data.en = extractText(entry.en ?? sample)
      if (Object.keys(data).length > 0) {
        await payload.update({ collection: 'reviews', id: existingDoc.id, data })
      }
      skipped += 1
      continue
    }

    toCreate.push({
      platform: 'Google',
      platform_id: platformId,
      platform_url: sample.link?.trim() || undefined,
      customer_name: sample.user?.name?.trim() || 'Unknown',
      customer_thumb: sample.user?.thumbnail?.trim() || '',
      customer_rate: Math.round(sample.rating ?? 0),
      ro: extractText(entry.ro ?? sample),
      ru: extractText(entry.ru ?? sample),
      en: extractText(entry.en ?? sample),
      hidden: false,
    })
  }

  const results = await Promise.allSettled(
    toCreate.map((data) => payload.create({ collection: 'reviews', data })),
  )
  const created = results.filter((r) => r.status === 'fulfilled').length

  return { fetched: byId.size, created, skipped }
}

export type ReviewsSectionSummary = {
  total: number
  average: number
}

/**
 * Server-side data for the public reviews section.
 *
 * Two queries on purpose: one fetches only the newest cards that the marquee
 * needs, while the second pulls just the rate column for every visible review
 * so the aggregate count/average stays accurate even when the collection grows
 * beyond the marquee limit.
 */
export async function getReviewsSectionData(limit = 10): Promise<{
  reviews: Review[]
  all: Review[]
  summary: ReviewsSectionSummary
}> {
  const payload = await getPayload({ config: configPromise })
  const where = { hidden: { equals: false } }

  const [latest, rates, all] = await Promise.all([
    payload.find({
      collection: 'reviews',
      where,
      sort: '-createdAt',
      limit,
      depth: 0,
      // Do not bypass collection access rules in a public-facing query.
      overrideAccess: false,
    }),
    payload.find({
      collection: 'reviews',
      where,
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { customer_rate: true },
    }),
    // Full visible set, server-rendered for SEO/indexing (marquee only needs
    // the newest few, but crawlers must see every review).
    payload.find({
      collection: 'reviews',
      where,
      sort: '-createdAt',
      pagination: false,
      depth: 0,
      overrideAccess: false,
    }),
  ])

  const total = rates.docs.length
  const average =
    total === 0
      ? 0
      : rates.docs.reduce((sum, doc) => sum + clampRating(doc.customer_rate ?? 0), 0) / total

  return {
    reviews: latest.docs,
    all: all.docs,
    summary: { total, average },
  }
}
