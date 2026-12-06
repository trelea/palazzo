export type ServiceArea = 'face' | 'body' | 'impacco' | 'phytoaestetica' | 'general'

export type TrackingPlacement =
  | 'nav_desktop'
  | 'nav_mobile'
  | 'hero'
  | 'home_services'
  | 'home_featured'
  | 'home_social_cta'
  | 'appointment_cta'
  | 'contact_dialog'
  | 'service_hero'
  | 'service_band'
  | 'service_products'
  | 'reviews'
  | 'contacts'
  | 'footer'
  | 'shop'
  | 'product_detail'

export type ContactChannel = 'phone' | 'email' | 'map' | 'whatsapp'

export type SocialPlatform = 'instagram' | 'facebook'

export type ShopFilter = 'all' | 'face' | 'body'

export interface LeadSubmittedPayload {
  formId: string
  placement: TrackingPlacement
  locale: string
  email: string
  phone: string
  firstName: string
  lastName: string
}

export interface LeadSubmitFailedPayload {
  formId: string
  placement: TrackingPlacement
  reason: 'network' | 'http'
}

export interface BookingStartedPayload {
  placement: TrackingPlacement
  service?: ServiceArea
  href: string
  cta?: string
}

export interface ContactClickedPayload {
  channel: ContactChannel
  placement: TrackingPlacement
  href: string
}

export interface ReviewClickedPayload {
  placement: TrackingPlacement
  href: string
}

export interface SocialClickedPayload {
  platform: SocialPlatform
  placement: TrackingPlacement
  href: string
}

export interface ServiceSelectedPayload {
  area: ServiceArea
  placement: TrackingPlacement
  destination: string
  action: string
}

export interface ProcedureViewedPayload {
  area: 'face' | 'body'
  procedureKey: string
  name: string
  priceMdl: number
}

export interface ProductsDiscoveredPayload {
  area: 'face' | 'body' | 'all'
  placement: TrackingPlacement
  destination: string
}

export interface ShopFilterChangedPayload {
  filter: ShopFilter
}

export interface ProductListViewedPayload {
  filter: ShopFilter
  count: number
}

export interface ProductViewedPayload {
  id: number | string
  slug: string
  name: string
  type: string
  priceMdl: number
}
