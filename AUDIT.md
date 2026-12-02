# Palazzo Aesthetics — Full Site Audit (UI / API / Metadata)

**Date:** 2026-11-27
**Scope:** Static review of all source files — frontend routes, components, i18n catalogs, Payload collections/config/migrations, custom API routes, and every metadata/SEO surface. No application files were modified.

---

## 1. Executive summary & attribution verdict

**Yes — the build is credited, to both parties, and it was deliberate.** The canonical source is the `AGENCY` constant at `src/lib/site.ts:117-134`:

| Entity | Value |
|---|---|
| Agency | **Devalon** — https://www.devalon.dev/ — contact@devalon.dev — +373 67 500 054 |
| Person | **Trelea Marius** — CEO & Lead Developer — https://md.linkedin.com/in/trelea-marius — treleamarius76@gmail.com |

- Git authorship: **31/32 commits** are `Trelea Marius <treleamarius76@gmail.com>`; the 32nd is a `Trelea Dev` merge (`6ff9549`). Remote: `github.com/trelea/palazzo`.
- The Devalon attribution was added by Marius in `4c404d2` (2026-10-08) and `b198634` (2026-10-09), confirmed by git pickaxe on `Devalon` / `AGENCY` / `agencyJsonLd` / `humans.txt`.
- **Coverage:** Metadata ✅ strong · UI ❌ none visible · API ❌ none. The credit exists for search engines and DevTools, but not for a human visitor looking at the page.
- Stored preference `.commandcode/taste/taste/taste.md:11` explicitly asks for a **visible footer credit** (agency site + dev LinkedIn + contact email/phone) — currently unmet.

---

## 2. UI layer

**Routes** (all under `src/app/(frontend)/[locale]/`): `/` (home), `/about-us`, `/phytoaestetica`, `/phytotherapy`, `/news`, `/news/[id]`, `/shop`, `/shop/[slug]`, `/contacts` — 9 routes × 3 locales (ro/en/ru; default `ro`, `localeDetection: false`).

**Shared shell:** `navbar.tsx`, `footer.tsx`, `mobile-menu.tsx`, `services-menu.tsx`, `language-switcher.tsx`; CTA/dialog flows (`appointment-cta`, `contact-dialog`, `contact-form`, `book-appointment-dialog` via Cal.com embed); content components (`reviews-section`, `benefits-tabs`, `issues-treated`, `phyto-face-body`, `impacco-*`, `product-image-zoom`, `shop-filter`, `partners-section`, `reveal`, `section-title`); 30+ `ui/*` primitives (aurora-text, bento-grid, border-beam, magic-card, marquee, particles, number-ticker, wobble-card, etc.).

**i18n:** `messages/{en,ro,ru}.json`; user-facing strings are keyed (no hardcoded copy found). Footer keys: `tagline, explore, services, contact, hours, weekdays, saturday, sunday, closed, followUs, rights, googleProfile, leaveReview` — **no credit/developer key**.

**Credit in UI:** only `src/components/dev-credit.tsx` — a client component that returns `null` and logs `Built by Devalon — Trelea Marius · https://www.devalon.dev/` to the browser console. Footer bottom bar renders only `© {year} Palazzo Aesthetics. All rights reserved.` plus `Palazzo · Aesthetics`. **A visitor cannot see who built the site.**

---

## 3. API layer

| Surface | Type | Behavior | Credit |
|---|---|---|---|
| `POST /api/contact` | Custom | Requires `RESEND_API_KEY`; optional `CONTACT_FROM_EMAIL` / `CONTACT_TO_EMAIL`; validates `name`, `surname`, `email`, `phone` + email regex; renders `ContactEmail` to HTML+text via `@react-email/render`; sends via Resend with `replyTo: visitor`; errors 400/500/502 | None |
| `POST /api/reviews/sync` | Custom | Bearer token `REVIEWS_SYNC_TOKEN`; 1-hour IP block on bad token; prod-only global 60s throttle; syncs Google reviews (en/ro/ru) into Payload `reviews`; all other methods masked as 404 | None |
| `/admin`, `/api/graphql`, `/api/graphql-playground`, `/api/[...slug]` | Payload auto | Admin UI + REST + GraphQL | None |
| `/my-route` | Demo scaffold | Returns a placeholder JSON message | None |

**Data/config:** 7 collections — `Users` (auth), `Media` (upload, public read), `News`, `Products`, `ProductTypes`, `ProductTags`, `Reviews` — all with public read, auth-required writes. DB: `sqliteAdapter` over libSQL/Turso (`push: false`, migrations-driven). Media: S3 plugin targeting Cloudflare R2. `robots.ts` disallows `/api/` but allows `/api/media/file/` via longest-match rule.

**Routing:** `middleware.ts` and `proxy.ts` both create a next-intl middleware with **different matchers** (`middleware` excludes `admin` / `my-route`; `proxy` excludes `trpc` but not `admin`) — duplicated config, maintenance smell.

**API gaps:** `/api/contact` has no rate limiting, honeypot, or captcha; no attribution header/field in any API response or the contact email; custom routes are excluded from the i18n middleware (intentional).

---

## 4. Metadata layer

**Global (`layout.tsx:46-85`):** `metadataBase`, templated title, localized description, `applicationName`, `publisher`, `robots: index/follow`, OG `website` + Twitter `summary_large_image` with `/og.png` (1200×630).

**Attribution in global metadata:**
- `authors: [{ name: 'Trelea Marius', url: LinkedIn }]` → Next emits `<meta name="author">` and `<link rel="author">`
- `creator: "Trelea Marius · Devalon"`
- `other`: `developer`, `developer-website`, `developer-linkedin`, `agency`, `agency-contact` — **non-standard names, ignored by crawlers**
- `<link rel="author" type="text/plain" href="/humans.txt" />` hoisted into `<head>`
- JSON-LD on **every page**: `agencyJsonLd()` = `@graph` [Organization Devalon with `founder` → Person Trelea Marius, `worksFor` → Org; WebSite with `creator` = Org, `author` = Person] + `websiteJsonLd()` = standalone WebSite with the same `@id`s and `creator`/`founder`.

**`public/humans.txt`:** TEAM block (Name Trelea Marius, Role CEO & Lead Developer, Organization Devalon, agency email + LinkedIn, `Developer: https://www.devalon.dev/`). Manually synced from `AGENCY` ("keep in sync" comment) — drift risk.

**Per-page SEO (`lib/seo.ts` `pageMetadata()`):** every one of the 9 routes calls it → title, description, canonical + full hreflang map (ro/en/ru + x-default), self-contained OG (with `alternateLocale`, article times where applicable) and Twitter cards.

**JSON-LD inventory (`lib/schema.ts`):**
- `localBusinessJsonLd` — site-wide `HealthAndBeautyBusiness`
- `agencyJsonLd` + `websiteJsonLd` — site-wide attribution
- `reviewsJsonLd` + `AggregateRating` — homepage via `ReviewsSection`
- `newsArticleJsonLd` + `breadcrumbJsonLd` — `/news/[id]`
- `productJsonLd` + `breadcrumbJsonLd` — `/shop/[slug]`
- `productListJsonLd` — `/shop`
- `serviceCatalogJsonLd` with priced `OfferCatalog` — `/phytoaestetica`, `/phytotherapy`

All rendered through `JsonLd` (`src/components/json-ld.tsx`) which escapes `<` to `\u003c` to prevent script-tag injection from CMS-sourced strings. `SITE_URL` defaults to `https://palazzoaesthetics.md`.

**Other metadata:** `sitemap.ts` (7 static paths × 3 locales + dynamic news/products, with hreflang alternates and review-based `lastModified` on `/`), `robots.ts`, `manifest.ts` (PWA, ro-only), `favicon.ico` / `icon.png` / `apple-icon.png` via Next file conventions.

---

## 5. Prioritized gaps

| # | Severity | Finding | Recommendation |
|---|---|---|---|
| 1 | High | No visible developer credit anywhere in UI, conflicting with the stored preference | Add a localized footer credit (agency link + LinkedIn + email/phone) with keys in all 3 message catalogs |
| 2 | Medium | Duplicate WebSite JSON-LD entities (`agencyJsonLd` + `websiteJsonLd`, same `@id`) | Keep one block; fold creator/author into it |
| 3 | Medium | Two `<link rel="author">` tags (LinkedIn + humans.txt) | Acceptable, but document or consolidate |
| 4 | Medium | Non-standard `other` meta tags are dead weight for SEO | Drop them; rely on `author` / `creator` + JSON-LD |
| 5 | Medium | `humans.txt` manually duplicated from `AGENCY` | Generate it via a route/build step from the same constant |
| 6 | Medium | `/api/contact` lacks anti-spam/rate limiting | Add honeypot + throttling |
| 7 | Low | `manifest.ts` references `/icons/*` files absent from `public/` | Add icons or remove entries |
| 8 | Low | `middleware.ts` + `proxy.ts` duplicate locale logic with different matchers | Consolidate to one convention |
| 9 | Low | Clinic `CONTACT.phone` is `null`; no `ContactPage` / `FAQPage` schema on `/contacts` | Fill in phone; add page-level schema if desired |
| 10 | Info | Attribution absent from API responses/headers and email template | Add only if explicitly desired (usually unnecessary) |

---

## 6. Conclusion

The site **is** attributed — **Devalon** as agency and **Trelea Marius** as CEO/Lead Developer — thoroughly at the metadata/structured-data level and in git history, added intentionally by Marius in October 2026. The gap is purely **UI visibility** (console-only credit) plus a handful of metadata hygiene issues. No other developer or agency is credited anywhere in code, content, or git.
