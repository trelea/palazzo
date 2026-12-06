import { emitGoogle, emitMeta } from './client'
import { once } from './dedupe'
import type {
  BookingStartedPayload,
  ContactClickedPayload,
  LeadSubmitFailedPayload,
  LeadSubmittedPayload,
  ProcedureViewedPayload,
  ProductListViewedPayload,
  ProductViewedPayload,
  ProductsDiscoveredPayload,
  ReviewClickedPayload,
  ServiceSelectedPayload,
  ShopFilterChangedPayload,
  SocialClickedPayload,
} from './types'

const CURRENCY = 'MDL' as const

function clean(value: string | undefined): string | undefined {
  const v = value?.trim()
  return v ? v : undefined
}

/** Fire on confirmed contact-form submission (2xx). Seeds Meta matching userData. */
export function trackLeadSubmitted(payload: LeadSubmittedPayload): void {
  const formId = payload.formId
  const placement = payload.placement
  const locale = payload.locale

  emitMeta(
    'Lead',
    {
      form_id: formId,
      placement,
      locale,
      content_name: 'contact_form',
    },
    {
      userData: {
        email: clean(payload.email),
        phone: clean(payload.phone),
        firstName: clean(payload.firstName),
        lastName: clean(payload.lastName),
      },
    },
  )

  emitGoogle('generate_lead', {
    form_id: formId,
    placement,
    locale,
    method: 'form',
  })
}

export function trackLeadSubmitFailed(payload: LeadSubmitFailedPayload): void {
  emitMeta('FormError', {
    form_id: payload.formId,
    placement: payload.placement,
    reason: payload.reason,
  })
  emitGoogle('form_error', {
    form_id: payload.formId,
    placement: payload.placement,
    reason: payload.reason,
  })
}

export function trackBookingStarted(payload: BookingStartedPayload): void {
  emitMeta('Schedule', {
    placement: payload.placement,
    service: payload.service ?? 'general',
    href: payload.href,
    cta: payload.cta,
    content_name: 'booking',
  })
  emitGoogle('appointment_click', {
    placement: payload.placement,
    service: payload.service ?? 'general',
    href: payload.href,
    cta: payload.cta,
  })
}

export function trackContactClicked(payload: ContactClickedPayload): void {
  const channel = payload.channel
  emitMeta('Contact', {
    channel,
    placement: payload.placement,
    href: payload.href,
  })

  const googleName =
    channel === 'phone'
      ? 'phone_click'
      : channel === 'email'
        ? 'email_click'
        : channel === 'whatsapp'
          ? 'whatsapp_click'
          : 'maps_click'

  emitGoogle(googleName, {
    channel,
    placement: payload.placement,
    href: payload.href,
  })
}

export function trackReviewClicked(payload: ReviewClickedPayload): void {
  emitMeta('OutboundClick', {
    placement: payload.placement,
    destination: 'google_reviews',
    href: payload.href,
  })
  emitGoogle('outbound_click', {
    placement: payload.placement,
    destination: 'google_reviews',
    href: payload.href,
  })
}

export function trackSocialClicked(payload: SocialClickedPayload): void {
  emitMeta('SocialClick', {
    platform: payload.platform,
    placement: payload.placement,
    href: payload.href,
  })
  emitGoogle('social_click', {
    platform: payload.platform,
    placement: payload.placement,
    href: payload.href,
  })
}

export function trackServiceSelected(payload: ServiceSelectedPayload): void {
  emitMeta('HeroCtaClick', {
    content_type: 'service',
    content_id: payload.area,
    area: payload.area,
    placement: payload.placement,
    destination: payload.destination,
    action: payload.action,
  })
  emitGoogle('select_content', {
    content_type: 'service',
    item_id: payload.area,
    area: payload.area,
    placement: payload.placement,
    destination: payload.destination,
    action: payload.action,
  })
}

export function trackProcedureViewed(payload: ProcedureViewedPayload): void {
  const key = `procedure:${payload.area}:${payload.procedureKey}`
  if (!once(key)) return

  const value = payload.priceMdl
  emitMeta('ViewContent', {
    content_ids: [payload.procedureKey],
    content_name: payload.name,
    content_type: 'product',
    content_category: `procedure_${payload.area}`,
    value,
    currency: CURRENCY,
  })
  emitGoogle('view_item', {
    currency: CURRENCY,
    value,
    items: [
      {
        item_id: payload.procedureKey,
        item_name: payload.name,
        item_category: `procedure_${payload.area}`,
        price: value,
        quantity: 1,
      },
    ],
  })
}

export function trackProductsDiscovered(payload: ProductsDiscoveredPayload): void {
  emitMeta('ButtonClick', {
    action: 'discover_products',
    area: payload.area,
    placement: payload.placement,
    destination: payload.destination,
  })
  emitGoogle('button_click', {
    action: 'discover_products',
    area: payload.area,
    placement: payload.placement,
    destination: payload.destination,
  })
}

export function trackShopFilterChanged(payload: ShopFilterChangedPayload): void {
  emitMeta('FilterApply', { filter: payload.filter, placement: 'shop' })
  emitGoogle('filter_apply', { filter: payload.filter, placement: 'shop' })
}

export function trackProductListViewed(payload: ProductListViewedPayload): void {
  const key = `product_list:${payload.filter}:${payload.count}`
  if (!once(key)) return

  emitMeta('ProductListView', {
    filter: payload.filter,
    item_count: payload.count,
    placement: 'shop',
  })
  emitGoogle('view_item_list', {
    item_list_id: `shop_${payload.filter}`,
    item_list_name: `Shop ${payload.filter}`,
    filter: payload.filter,
    item_count: payload.count,
  })
}

export function trackProductViewed(payload: ProductViewedPayload): void {
  const key = `product:${payload.slug}`
  if (!once(key)) return

  const value = payload.priceMdl
  emitMeta('ViewContent', {
    content_ids: [String(payload.id)],
    content_name: payload.name,
    content_type: 'product',
    content_category: payload.type,
    value,
    currency: CURRENCY,
  })
  emitGoogle('view_item', {
    currency: CURRENCY,
    value,
    items: [
      {
        item_id: String(payload.id),
        item_name: payload.name,
        item_category: payload.type,
        price: value,
        quantity: 1,
      },
    ],
  })
}
