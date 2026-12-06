import { SITE_URL } from '@/lib/seo'

/** Single source of truth for Devalon Signal tracking configuration. */
export const TRACKING = {
  metaPixelId: '3588900057949821',
  gtmId: 'GTM-TTKJRJQD',
} as const

/** Dev-only logs for both vendors (Meta + Google). */
export const TRACKING_LOGS = process.env.NODE_ENV === 'development'

/** Origin used when minting the Devalon Signal JWT. */
export function signalOrigin(): string {
  return process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : SITE_URL
}
