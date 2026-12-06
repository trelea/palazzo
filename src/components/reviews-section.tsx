import type { CSSProperties } from 'react'
import { Star } from 'lucide-react'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'

import type { Review } from '@/payload-types'
import { clampRating, reviewText, splitReviewRows, type ReviewLocale } from '@/lib/review-format'
import { getReviewsSectionData } from '@/lib/reviews'
import { reviewsJsonLd } from '@/lib/schema'
import { JsonLd } from '@/components/json-ld'
import { GOOGLE_REVIEW_LINK } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Marquee } from '@/components/ui/marquee'
import { DotTexture } from '@/components/dot-texture'
import { Reveal } from '@/components/reveal'
import { SectionTitle } from '@/components/section-title'

/**
 * The marquee is a teaser, not the full review archive: the newest ten are
 * enough to fill two rows, while the aggregate above still uses every visible
 * review from the database.
 */
const MAX_MARQUEE_REVIEWS = 10
/** Four reviews already split evenly into two balanced rows. */
const TWO_ROW_THRESHOLD = 4

/**
 * The Magic UI marquee repeats the whole child list per animation group. Two
 * copies already fill a wide viewport once a row has three or more cards;
 * smaller sets get more copies so the loop stays seamless.
 */
function marqueeRepeat(count: number): number {
  if (count <= 1) return 6
  if (count === 2) return 4
  return 2
}

type ReviewView = {
  id: number
  name: string
  thumb: string
  platform: Review['platform']
  rating: number
  text: string
}

function StarRating({
  value,
  label,
  size = 'sm',
  className,
}: {
  value: number
  label: string
  size?: 'sm' | 'md'
  className?: string
}) {
  const filled = clampRating(value)

  return (
    <span
      role="img"
      aria-label={label}
      className={cn('inline-flex items-center gap-0.5', className)}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn(
            'shrink-0',
            size === 'md' ? 'size-4 sm:size-5' : 'size-3.5',
            index < filled
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-transparent text-muted-foreground/30',
          )}
        />
      ))}
    </span>
  )
}

function ReviewAvatar({ name, src }: { name: string; src: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-medium text-brand sm:size-12 sm:text-base"
      >
        {initials || '★'}
      </span>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={48}
      height={48}
      loading="lazy"
      decoding="async"
      // Google profile photos often reject requests that carry a referrer.
      referrerPolicy="no-referrer"
      className="size-9 shrink-0 rounded-full object-cover ring-1 ring-brand/15 sm:size-12"
    />
  )
}

function ReviewCard({ review, ratingLabel }: { review: ReviewView; ratingLabel: string }) {
  return (
    <div
      className="flex h-64 w-[min(85vw,26rem)] shrink-0 flex-col gap-4 overflow-hidden rounded-2xl border border-brand/25 bg-card p-6 sm:h-64 sm:border-2 lg:h-[17rem] lg:w-[30rem]"
      style={{ borderRadius: '0.75rem' }}
    >
        <div className="flex items-start gap-4">
          <ReviewAvatar name={review.name} src={review.thumb} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-medium text-foreground sm:text-lg">{review.name}</p>
            <p className="text-xs text-muted-foreground sm:text-sm">{review.platform}</p>
          </div>
          <StarRating
            value={review.rating}
            label={`${review.rating} ${ratingLabel}`}
            size="md"
            className="shrink-0 pt-1.5"
          />
        </div>

        {review.text ? (
          <blockquote className="line-clamp-4 overflow-hidden text-base leading-relaxed text-muted-foreground sm:line-clamp-5 lg:line-clamp-6">
            {review.text.split('\n').map((line, index) => {
              const match = line.match(/^([^:\n]{1,32}):\s*(.*)$/)
              if (match && match[1].trim() && !/[.!?]/.test(match[1])) {
                return (
                  <span key={index}>
                    {index > 0 ? <br /> : null}
                    <span aria-hidden="true" className="text-brand">
                      •{' '}
                    </span>
                    <span className="font-semibold text-foreground">{match[1].trim()}:</span>{' '}
                    {match[2].trim()}
                  </span>
                )
              }
              return line.trim() ? (
                <span key={index}>
                  {index > 0 ? <br /> : null}
                  {line}
                </span>
              ) : null
            })}
          </blockquote>
        ) : null}
    </div>
  )
}

/** One horizontal desktop row. The loop speed scales with the card count. */
function ReviewRow({
  reviews,
  reverse = false,
  ratingLabel,
}: {
  reviews: ReviewView[]
  reverse?: boolean
  ratingLabel: string
}) {
  const repeat = marqueeRepeat(reviews.length)

  return (
    <div className="overflow-x-hidden overflow-y-visible">
      <Marquee
        pauseOnHover
        reverse={reverse}
        repeat={repeat}
        style={{ '--duration': `${reviews.length * repeat * 8}s` } as CSSProperties}
        className="!overflow-visible !p-0 [--gap:1.25rem] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} ratingLabel={ratingLabel} />
        ))}
      </Marquee>
    </div>
  )
}

/** Mobile presentation: a single centered column looping upwards. */
function MobileReviewMarquee({
  reviews,
  ratingLabel,
}: {
  reviews: ReviewView[]
  ratingLabel: string
}) {
  const repeat = marqueeRepeat(reviews.length)

  return (
    <div className="h-[48rem] overflow-y-hidden overflow-x-visible">
      <Marquee
        vertical
        pauseOnHover
        repeat={repeat}
        style={{ '--duration': `${reviews.length * repeat * 12}s` } as CSSProperties}
        className="!overflow-visible !p-0 h-full items-center [--gap:1.25rem] [mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)]"
      >
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} ratingLabel={ratingLabel} />
        ))}
      </Marquee>
    </div>
  )
}

export async function ReviewsSection() {
  const [t, locale, { reviews, all, summary }] = await Promise.all([
    getTranslations('HomePage.reviews'),
    getLocale(),
    getReviewsSectionData(MAX_MARQUEE_REVIEWS),
  ])

  const reviewLocale: ReviewLocale = ['ro', 'en', 'ru'].includes(locale)
    ? (locale as ReviewLocale)
    : 'ro'

  const items: ReviewView[] = reviews.map((review) => ({
    id: review.id,
    name: review.customer_name?.trim() || 'Google user',
    thumb: review.customer_thumb?.trim() || '',
    platform: review.platform,
    rating: clampRating(review.customer_rate),
    text: reviewText(review, reviewLocale),
  }))

  const visible = items.slice(0, MAX_MARQUEE_REVIEWS)

  // All visible reviews, rendered server-side for crawlers. The marquee only
  // shows the newest few, but the full set must be indexable.
  const allItems: ReviewView[] = all.map((review) => ({
    id: review.id,
    name: review.customer_name?.trim() || 'Google user',
    thumb: review.customer_thumb?.trim() || '',
    platform: review.platform,
    rating: clampRating(review.customer_rate),
    text: reviewText(review, reviewLocale),
  }))

  const seoReviews = all.map((review) => ({
    name: review.customer_name?.trim() || 'Google user',
    rating: clampRating(review.customer_rate),
    text: reviewText(review, reviewLocale),
    datePublished: review.createdAt,
  }))
  const rows = splitReviewRows(visible, TWO_ROW_THRESHOLD)

  return (
    <section
      aria-label={t('title')}
      className="relative isolate flex min-h-screen flex-col justify-center border-y border-brand/10 bg-brand-subtle/30 py-20 lg:py-28"
    >
      <JsonLd data={reviewsJsonLd(locale, seoReviews, summary)} />
      <DotTexture />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionTitle className="mx-auto">{t('title')}</SectionTitle>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {t('subtitle')}
          </p>
        </Reveal>
      </div>

      {visible.length > 0 ? (
        <>
          {/* The marquee repeats cards and is hidden from assistive tech; this
              list exposes each review exactly once. */}
          <ul className="sr-only">
            {allItems.map((review) => (
              <li key={review.id}>
                {review.name} — {review.rating} {t('ratingLabel')}: {review.text}
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:mt-12 lg:px-8">
            <div className="relative">
              <div aria-hidden="true" className="lg:hidden">
                <MobileReviewMarquee reviews={visible} ratingLabel={t('ratingLabel')} />
              </div>

              <div aria-hidden="true" className="hidden lg:block">
                <div className="space-y-5">
                  {rows.map((row, index) => (
                    <ReviewRow
                      key={index}
                      reviews={row}
                      reverse={index === 1}
                      ratingLabel={t('ratingLabel')}
                    />
                  ))}
                </div>
              </div>

              {/* Side gradients ("shades") so the marquee fades into the section
                  background instead of running edge-to-edge at full width. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-brand-subtle/30 to-transparent sm:w-20 lg:w-32"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-brand-subtle/30 to-transparent sm:w-20 lg:w-32"
              />
            </div>
          </div>
        </>
      ) : (
        <Reveal className="mx-auto mt-12 max-w-xl px-4 sm:px-6 lg:px-8">
          <Card className="items-center gap-0 rounded-2xl border border-brand/15 bg-background/70 px-6 py-10 text-center shadow-sm">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Star className="size-6 fill-yellow-400 text-yellow-400" aria-hidden="true" />
            </span>
            <p className="mt-5 max-w-sm text-muted-foreground">{t('empty')}</p>
          </Card>
        </Reveal>
      )}

      <Reveal delay={0.1} className="mx-auto mt-8 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3">
          <Button
            asChild
            className="h-auto gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-medium text-brand-foreground shadow-md hover:bg-brand-muted"
          >
            <a
              href={GOOGLE_REVIEW_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('leaveReview')}
              data-track="review"
              data-track-placement="reviews"
            >
              <Star className="size-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
              {t('leaveReviewCta')}
            </a>
          </Button>

        </div>
      </Reveal>
    </section>
  )
}
