import { describe, expect, it } from 'vitest'

import type { Review } from '@/payload-types'
import { clampRating, normalizeReviewText, reviewText, splitReviewRows } from '@/lib/review-format'

describe('review formatting', () => {
  it('normalizes plain strings', () => {
    expect(normalizeReviewText('  Great experience  ')).toBe('Great experience')
  })

  it('joins structured JSON arrays with line breaks', () => {
    expect(normalizeReviewText(['services: Massage', 'atmosphere: Cozy'])).toBe(
      'services: Massage\natmosphere: Cozy',
    )
  })

  it('returns an empty string for missing or unsupported values', () => {
    expect(normalizeReviewText(null)).toBe('')
    expect(normalizeReviewText(undefined)).toBe('')
    expect(normalizeReviewText([])).toBe('')
  })

  it('falls back to English when the active locale is empty', () => {
    const review = {
      en: 'English text',
      ro: '',
      ru: '',
    } as Review

    expect(reviewText(review, 'ro')).toBe('English text')
  })

  it('clamps ratings to the 0-5 range', () => {
    expect(clampRating(5)).toBe(5)
    expect(clampRating(255)).toBe(5)
    expect(clampRating(-3)).toBe(0)
    expect(clampRating(Number.NaN)).toBe(0)
  })

  it('keeps small review sets on a single marquee row', () => {
    expect(splitReviewRows(['a', 'b', 'c'])).toEqual([['a', 'b', 'c']])
  })

  it('splits larger review sets into two balanced rows', () => {
    expect(splitReviewRows(['a', 'b', 'c', 'd'])).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ])
    expect(splitReviewRows(['a', 'b', 'c', 'd', 'e'])).toEqual([
      ['a', 'b', 'c'],
      ['d', 'e'],
    ])
  })

  it('never returns more than two marquee rows', () => {
    expect(splitReviewRows(Array.from({ length: 10 }, (_, index) => index))).toHaveLength(2)
  })
})
