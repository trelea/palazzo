import { useTranslations } from 'next-intl'
import { Clock, Mail, MapPin, Phone, Star } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { NAV_LINKS, SERVICE_LINKS, CONTACT, LOGO_SRC, OPENING_HOURS_LABEL, GOOGLE_REVIEW_LINK, GOOGLE_BUSINESS_PROFILE } from '@/lib/site'
import { FacebookIcon, InstagramIcon } from '@/components/social-icons'
import { DevalonBacklink } from '@devalon.dev/credits/next'
import { SITE_URL } from '@/lib/seo'

const SOCIALS = [
  { href: CONTACT.social.instagram, label: 'Instagram', Icon: InstagramIcon },
  { href: CONTACT.social.facebook, label: 'Facebook', Icon: FacebookIcon },
]

export default function Footer({ locale }: { locale?: string }) {
  const t = useTranslations('Footer')
  const tn = useTranslations('Nav')
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden border-t border-border/60 bg-gradient-to-b from-brand-subtle/50 to-background">
      {/* Subtle CSS dot texture — no JS, no extra dependency. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 text-brand opacity-[0.05] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:18px_18px]"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" aria-label="Palazzo Aesthetics — home" className="inline-flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={LOGO_SRC} alt="Palazzo Aesthetics" width={56} height={56} className="size-12 shrink-0 sm:size-14" />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-lg font-semibold tracking-[0.18em] text-brand uppercase">
                  Palazzo
                </span>
                <span className="text-[0.65rem] font-medium tracking-[0.32em] text-muted-foreground uppercase">
                  Aesthetics
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t('tagline')}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {SOCIALS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  data-track="social"
                  data-track-platform={label.toLowerCase()}
                  data-track-placement="footer"
                  className="inline-flex size-9 items-center justify-center rounded-none border border-border/70 text-foreground/70 transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground"
                >
                  <Icon className="size-5" />
                </a>
              ))}
              <a
                href={GOOGLE_BUSINESS_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('googleProfile')}
                data-track="review"
                data-track-placement="footer"
                className="inline-flex size-9 items-center justify-center rounded-none border border-border/70 text-foreground/70 transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground"
              >
                <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.19 3.32v2.76h3.55c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.55-2.76c-.98.66-2.24 1.06-3.73 1.06-2.87 0-5.3-1.94-6.17-4.54H2.18v2.84A11 11 0 0 0 12 23z"/>
                  <path fill="#FBBC05" d="M5.83 13.99A6.6 6.6 0 0 1 5.5 12c0-.69.12-1.37.33-2V7.16H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.94l3.65-2.95z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.16l3.65 2.84C6.7 7.31 9.13 5.38 12 5.38z"/>
                </svg>
              </a>
              <a
                href={GOOGLE_REVIEW_LINK}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('leaveReview')}
                data-track="review"
                data-track-placement="footer"
                className="inline-flex size-9 items-center justify-center rounded-none border border-border/70 text-foreground/70 transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground"
              >
                <Star className="size-5 fill-yellow-400 text-yellow-400" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <nav aria-label={t('explore')}>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-foreground uppercase">
              {t('explore')}
            </h2>
            <ul className="mt-4 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand"
                  >
                    {tn(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label={t('services')}>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-foreground uppercase">
              {t('services')}
            </h2>
            {/* Flat four-item list — Phyto-Esthetics, Face, Body, Impacco.
                The footer's Services column deliberately drops the navbar's
                nesting: there are no hover/focus affordances here to reveal a
                submenu, so the sub-items are simply listed inline, in source
                order. `flatMap` splices each service's children in directly
                after it. */}
            <ul className="mt-4 space-y-3">
              {SERVICE_LINKS.flatMap((service) => [service, ...service.children]).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    scroll={link.href.includes('service=') ? false : undefined}
                    className="text-sm text-muted-foreground transition-colors hover:text-brand"
                  >
                    {tn(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="text-xs font-semibold tracking-[0.18em] text-foreground uppercase">
              {t('contact')}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {CONTACT.phone && CONTACT.phoneHref && (
                <li>
                  <a
                    href={CONTACT.phoneHref}
                    data-track="contact"
                    data-track-channel="phone"
                    data-track-placement="footer"
                    className="group flex items-start gap-3 transition-colors hover:text-brand"
                  >
                    <Phone className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span>{CONTACT.phone}</span>
                  </a>
                </li>
              )}
              <li>
                <a
                  href={CONTACT.emailHref}
                  data-track="contact"
                  data-track-channel="email"
                  data-track-placement="footer"
                  className="group flex items-start gap-3 transition-colors hover:text-brand"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>{CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={CONTACT.mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="contact"
                  data-track-channel="map"
                  data-track-placement="footer"
                  className="group flex items-start gap-3 transition-colors hover:text-brand"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>{CONTACT.address}</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand" />
                <span className="space-y-0.5">
                  <span className="block">
                    {t('weekdays')}: <span className="text-foreground/80">{OPENING_HOURS_LABEL}</span>
                  </span>
                  <span className="block">
                    {t('saturday')}: <span className="text-foreground/80">{t('closed')}</span>
                  </span>
                  <span className="block">
                    {t('sunday')}: <span className="text-foreground/80">{t('closed')}</span>
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-border/60 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">
            © {year} Palazzo Aesthetics. {t('rights')}
          </p>
          <p className="font-heading text-sm tracking-[0.2em] text-brand/70 uppercase">
            Palazzo · Aesthetics
          </p>
          <DevalonBacklink
            site_url={SITE_URL}
            locale={(locale as 'ro' | 'ru' | 'en') ?? 'en'}
            className="text-sm text-muted-foreground [&>a]:relative [&>a]:no-underline [&>a]:after:absolute [&>a]:after:left-0 [&>a]:after:bottom-0 [&>a]:after:h-px [&>a]:after:w-0 [&>a]:after:bg-current [&>a]:after:transition-all [&>a]:after:duration-200 [&>a]:hover:after:w-full"
          />
        </div>
      </div>
    </footer>
  )
}
