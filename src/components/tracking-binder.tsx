'use client'

import { useEffect } from 'react'
import {
  trackBookingStarted,
  trackContactClicked,
  trackProductsDiscovered,
  trackReviewClicked,
  trackServiceSelected,
  trackSocialClicked,
} from '@/lib/tracking'
import type { ContactChannel, TrackingPlacement, ServiceArea, SocialPlatform } from '@/lib/tracking/types'

function asPlacement(value: string | undefined): TrackingPlacement {
  return (value as TrackingPlacement) || 'hero'
}

function asService(value: string | undefined): ServiceArea | undefined {
  return value ? (value as ServiceArea) : undefined
}

function asChannel(value: string | undefined): ContactChannel | undefined {
  return value ? (value as ContactChannel) : undefined
}

function asPlatform(value: string | undefined): SocialPlatform | undefined {
  return value ? (value as SocialPlatform) : undefined
}

/** Delegated click tracker for server-rendered links/buttons with `data-track`. */
export function TrackingBinder(): null {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return

      const el = target.closest<HTMLElement>('[data-track]')
      if (!el) return

      const track = el.dataset.track
      const placement = asPlacement(el.dataset.trackPlacement)
      const anchor = el instanceof HTMLAnchorElement ? el : el.closest('a')
      const href = el.dataset.trackHref || anchor?.href || ''

      switch (track) {
        case 'booking': {
          trackBookingStarted({
            placement,
            service: asService(el.dataset.trackService),
            href,
            cta: el.dataset.trackLabel,
          })
          break
        }
        case 'contact': {
          const channel = asChannel(el.dataset.trackChannel)
          if (!channel) break
          trackContactClicked({ channel, placement, href })
          break
        }
        case 'review': {
          trackReviewClicked({ placement, href })
          break
        }
        case 'social': {
          const platform = asPlatform(el.dataset.trackPlatform)
          if (!platform) break
          trackSocialClicked({ platform, placement, href })
          break
        }
        case 'service': {
          trackServiceSelected({
            area: (asService(el.dataset.trackArea) || 'phytoaestetica') as ServiceArea,
            placement,
            destination: el.dataset.trackDestination || href,
            action: el.dataset.trackAction || 'click',
          })
          break
        }
        case 'products': {
          const area = (el.dataset.trackArea as 'face' | 'body' | 'all' | undefined) || 'all'
          trackProductsDiscovered({
            area,
            placement,
            destination: el.dataset.trackDestination || href,
          })
          break
        }
        default:
          break
      }
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return null
}
