'use client'

import type { ReactNode } from 'react'

import { BOOKING_LINK } from '@/lib/site'
import { trackBookingStarted } from '@/lib/tracking'
import type { ServiceArea, TrackingPlacement } from '@/lib/tracking'

type Props = {
  children: ReactNode
  placement?: TrackingPlacement
  service?: ServiceArea
  cta?: string
}

/**
 * Wraps a booking button and navigates to the external booking page on click.
 * Replaces the former Cal.com modal trigger — all booking buttons across the
 * site now share a single destination.
 */
export function BookServiceTrigger({
  children,
  placement = 'appointment_cta',
  service = 'general',
  cta,
}: Props) {
  return (
    <a
      href={BOOKING_LINK}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackBookingStarted({ placement, service, href: BOOKING_LINK, cta })}
    >
      {children}
    </a>
  )
}

/**
 * Booking link wrapper — renders children as a link to the external booking
 * page. Replaces the former service-picker dialog.
 */
export function BookAppointmentDialog({
  children,
  placement = 'appointment_cta',
  service = 'general',
  cta,
}: Props) {
  return (
    <a
      href={BOOKING_LINK}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackBookingStarted({ placement, service, href: BOOKING_LINK, cta })}
    >
      {children}
    </a>
  )
}
