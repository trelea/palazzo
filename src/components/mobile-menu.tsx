'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { ArrowRight, ChevronDown, Leaf, Menu, PersonStanding, ScanFace, Sparkles } from 'lucide-react'

import { Link, usePathname } from '@/i18n/navigation'
import { useSearchParams } from 'next/navigation'
import { NAV_ITEMS, LOGO_SRC, BOOKING_LINK, GOOGLE_REVIEW_LINK, type ServiceKey } from '@/lib/site'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { NavLink } from '@/components/nav-link'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

/** Icon per discipline — mirrors the desktop services menu. */
const SERVICE_ICON: Record<ServiceKey, typeof Leaf> = {
  phytoaestetica: Sparkles,
  face: ScanFace,
  body: PersonStanding,
  impacco: Leaf,
}

const matches = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

export function MobileMenu() {
  const t = useTranslations('Nav')
  const ts = useTranslations('HomePage.services')
  const pathname = usePathname()
  const serviceParam = useSearchParams().get('service')
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  /** `href` may carry `?service=face|body` — active only when param matches. */
  const isActiveHref = (href: string) => {
    const [path, query] = href.split('?')
    if (!matches(pathname, path)) return false
    if (!query) return true
    const want = new URLSearchParams(query).get('service')
    return want ? serviceParam === want : true
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t('openMenu')}
          className="inline-flex size-10 items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[min(88vw,22rem)] flex-col p-0">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_SRC} alt="Palazzo Aesthetics" width={36} height={36} className="size-9" />
            <span className="flex flex-col leading-none">
              <span className="font-heading text-base font-semibold tracking-[0.18em] text-brand uppercase">
                Palazzo
              </span>
              <span className="text-[0.6rem] font-medium tracking-[0.3em] text-muted-foreground uppercase">
                Aesthetics
              </span>
            </span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-1 px-4 py-6">
          {NAV_ITEMS.map((item) =>
            item.type === 'group' ? (
              <Collapsible key={item.key} defaultOpen className="mt-1">
                <CollapsibleTrigger className="group/col flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground">
                  {t(item.key)}
                  <ChevronDown className="size-4 opacity-60 transition-transform duration-300 group-data-[state=open]/col:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-border pl-3">
                    {item.children.map((service) => {
                      const Icon = SERVICE_ICON[service.key]
                      const isActive = matches(pathname, service.href)

                      // Every top-level service renders the identical row. A
                      // service with children additionally lists them below,
                      // always expanded — no nested toggle.
                      return (
                        <div key={service.href}>
                          <Link
                            href={service.href}
                            onClick={close}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                              'group/item flex items-center gap-3 rounded-lg p-3 transition-colors',
                              isActive ? 'bg-brand-subtle/50' : 'hover:bg-muted',
                            )}
                          >
                            <span
                              className={cn(
                                'inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors',
                                isActive
                                  ? 'bg-brand text-brand-foreground'
                                  : 'bg-brand/10 text-brand',
                              )}
                            >
                              <Icon className="size-5" strokeWidth={1.6} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={cn(
                                  'text-base font-medium',
                                  isActive ? 'text-brand' : 'text-foreground',
                                )}
                              >
                                {t(service.key)}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {ts(`${service.key}Focus`)}
                              </p>
                            </div>
                            <ArrowRight className="size-4 shrink-0 text-brand opacity-0 transition-opacity group-hover/item:opacity-100" />
                          </Link>

                          {service.children.length > 0 && (
                            <div className="mt-1 ml-4 flex flex-col gap-1 border-l border-border pl-3">
                              {service.children.map((child) => {
                                const ChildIcon = SERVICE_ICON[child.key]
                                const isChildActive = isActiveHref(child.href)
                                return (
                                  <Link
                                    key={child.href}
                                    href={child.href}
                                    scroll={false}
                                    onClick={close}
                                    aria-current={isChildActive ? 'page' : undefined}
                                    className={cn(
                                      'group/child flex items-center gap-3 rounded-lg p-3 transition-colors',
                                      isChildActive ? 'bg-brand-subtle/50' : 'hover:bg-muted',
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        'inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                                        isChildActive
                                          ? 'bg-brand text-brand-foreground'
                                          : 'bg-brand/10 text-brand',
                                      )}
                                    >
                                      <ChildIcon className="size-4" strokeWidth={1.6} />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p
                                        className={cn(
                                          'text-sm font-medium',
                                          isChildActive ? 'text-brand' : 'text-foreground',
                                        )}
                                      >
                                        {t(child.key)}
                                      </p>
                                      <p className="truncate text-xs text-muted-foreground">
                                        {ts(`${child.key}Focus`)}
                                      </p>
                                    </div>
                                    <ArrowRight className="size-3.5 shrink-0 text-brand opacity-0 transition-opacity group-hover/child:opacity-100" />
                                  </Link>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ) : (
              <NavLink key={item.href} href={item.href} variant="mobile" onNavigate={close}>
                {t(item.key)}
              </NavLink>
            ),
          )}
        </div>

        <div className="mt-auto border-t px-6 py-5">
          <a
            href={GOOGLE_REVIEW_LINK}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('leaveReview')}
            data-track="review"
            data-track-placement="nav_mobile"
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border border-brand/30 px-5 py-3 text-base font-medium text-brand transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            <Star className="size-5 fill-yellow-400 text-yellow-400" />
            {t('leaveReview')}
          </a>
          <ShimmerButton
            asChild
            background="var(--brand)"
            shimmerColor="#ffffff"
            borderRadius="10px"
            className="w-full px-5 py-3 text-base font-medium"
          >
            <a
              href={BOOKING_LINK}
              target="_blank"
              rel="noopener noreferrer"
              data-track="booking"
              data-track-placement="nav_mobile"
              data-track-service="general"
              data-track-label="nav_book_mobile"
            >
              {t('book')}
            </a>
          </ShimmerButton>
        </div>
      </SheetContent>
    </Sheet>
  )
}
