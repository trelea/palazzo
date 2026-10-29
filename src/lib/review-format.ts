import type { Review } from '@/payload-types'

/** Locales that match the localized JSON fields on the Reviews collection. */
export type ReviewLocale = 'ro' | 'en' | 'ru'

/**
 * Reviews store their localized text in JSON fields. Depending on how a row was
 * imported, the value is either a plain string or an array of strings (for
 * reviews that only carried structured "key: value" details).
 */
export function normalizeReviewText(value: Review['en'] | undefined | null): string {
  if (typeof value === 'string') return value.trim()

  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
      .filter(Boolean)
      .join('\n')
  }

  return ''
}

/** Localized review text, falling back to English when a locale column is empty. */
export function reviewText(review: Review, locale: ReviewLocale): string {
  return (
    normalizeReviewText(review[locale]) ||
    normalizeReviewText(review.en) ||
    normalizeReviewText(review.ro) ||
    normalizeReviewText(review.ru)
  )
}

/** Clamp a CMS rating to the 0-5 range the star row can render. */
export function clampRating(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(5, Math.max(0, Math.round(value)))
}

/**
 * Split reviews into at most two marquee rows. Small sets stay on one row; once
 * the set reaches `threshold`, it is halved so both desktop rows stay balanced.
 */
export function splitReviewRows<T>(items: T[], threshold = 4): T[][] {
  if (items.length < threshold) return [items]

  const midpoint = Math.ceil(items.length / 2)
  return [items.slice(0, midpoint), items.slice(midpoint)]
}
