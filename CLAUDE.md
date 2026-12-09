# CLAUDE.md — Manto

Read this at the start of every session. These rules are non-negotiable unless explicitly overridden.

---

## What we're building

Manto is a curated SME deal platform for Italy and Portugal. Business owners list their businesses for sale. Buyers browse structured deal pages. The product must feel like a trusted financial tool — not a startup, not a marketplace, not a real estate website.

Solo-operated, bootstrapped. Keep the codebase simple. No unnecessary abstractions.

---

## Infrastructure

- **GitHub:** github.com/angelo87/Ownly
- **Live URL:** https://onmanto.com
- **Vercel:** auto-deploys on every push
- **Supabase:** project URL in environment variables
- **Resend:** deferred — add when first email feature is needed

---

## Stack

- Next.js 15 (App Router)
- Tailwind CSS v4
- shadcn/ui — always restyle to match design tokens, never use defaults unstyled
- Supabase (Postgres + Auth + Storage)
- Anthropic Claude API — claude-sonnet-4-20250514
- next-intl (en and pt)
- Vercel

---

## Design

Follow all rules in DESIGN.md. Read it before writing any component.

---

## Build order

1. Epic B — Seller input flow
2. Epic C — Deal presentation page
3. Epic D — Buyer discovery + inquiry flow
4. Epic A — Landing pages (last)

Full requirements for each epic are in bottega-product-doc.md.

---

## Hard rules

- No hardcoded colour values — use CSS variables defined in DESIGN.md
- No hardcoded strings — use next-intl translation keys
- All inputs must have visible labels
- No `any` TypeScript types
- Never hard delete user data — use `deleted_at` soft delete
- RLS enabled on all Supabase tables from day one
- `/en/institutional-buy-side` is a public URL shared with investors. Never rename, move or delete it, and never add middleware that redirects or rewrites it. If it must change, add a 301 redirect from `/en/institutional-buy-side` to `https://onmanto.com` in the same change

---

## Outreach click tracking

- `/r/<campaign>/<firmId>?to=page|book` (`app/r/[campaign]/[firmId]/route.ts`) is used in sent cold emails and on the website. Never rename or remove it: links already in inboxes depend on it. It always 302s, even if logging fails.
- Destinations come only from `lib/tracking/destinations.ts` (campaign landing map and booking URL). Never redirect to a URL taken from the request. Change a campaign's landing page there.
- `middleware.ts` excludes `/r/` from its matcher; keep it that way.
- Each GET is logged to `outreach_clicks` (RLS, no policies, service role insert only, IPs stored only as `sha256(ip|CLICK_IP_SALT|UTC date)`). HEAD is not logged. Bots are flagged, not dropped (`lib/tracking/bot-detect.ts`).
- `outreach_click_summary` view: per campaign and firm, human clicks exclude user-agent bots and bursts (another click for the same firm within 10 seconds). It is service-role only.
- Report: `tools/click_report.py` (see README).

## Campaign landing pages

- `/[locale]/contabilidade` (`app/[locale]/(campaign)/contabilidade/page.tsx`) is the landing page for the accounting-firm cold emails. It is `experiment: true` in `SITE_PAGES` (noindex, not in the sitemap) and is not linked from the site.
- The `(campaign)` layout has no site navigation: logo (not a link), language toggle, booking button; the footer keeps only privacy, terms and LinkedIn. Do not add nav links there.
- Booking buttons link to `/r/web-contabilidade/anon?to=book` (plain `<a>`, new tab, never `next/link`). `acc-lt500k-first` and `acc-lt500k-fu` `?to=page` clicks land here (`lib/tracking/destinations.ts`).
- Settings, including the investor line flag (`showInvestorLine`, off by default), live in `lib/campaigns/contabilidade.ts`.
- `/pt/contabilidade-carta` is the same page for the letter campaign (Portuguese only; `/en/contabilidade-carta` redirects to `/en/contabilidade`). Its booking buttons use `/r/web-contabilidade-carta/anon?to=book`. Both routes render `components/campaign/ContabilidadeLanding.tsx`: edit the content there, never copy it. The header booking link per path is `CAMPAIGN_BOOK_HREFS`.
- The enquiry form here is the short form (`shortForm` on `ExpandableSellerForm`): step 1 saves name, email and phone to `seller_searches` at once, then the usual questions are optional and update the same row (`startSellerSearch` and `updateSellerSearch` in `app/actions/seller-search.ts`).
- Short-form leads store the page in `seller_searches.source` (`contabilidade` or `contabilidade-carta`; allowlist `LEAD_SOURCES` in `app/actions/seller-search.ts`). The full form leaves it null.
- The printed letters carry one QR code for `https://onmanto.com/r/carta-qr/anon` (`CARTA_QR_URL`), which logs a `carta-qr` click and lands on `/pt/contabilidade-carta`. Never rename that campaign or remove it from `CAMPAIGN_LANDING_PATHS`: the codes are on paper.

---

## Writing & Copy

- Never use em dashes (—), en dashes (–), or hyphens as punctuation in UI copy or marketing text
- Use commas, colons, periods, or restructure the sentence instead
- Numeric ranges are the only exception: €1–2.5M, 20–35%, 6–12 months

---

## i18n

Use `useTranslations('namespace')` in every component. Locale files in `/messages/`: `en.json` and `pt.json` (pt-PT). No other locales, no empty placeholders.

- The URL alone decides the language. No geo, cookie or Accept-Language redirects.
- A page is served under `/pt` only when it has real Portuguese copy and lists `'pt'` in `SITE_PAGES` (`lib/seo/pages.ts`). Other `/pt/...` URLs 308 to `/en/...`. `/pt` is the PT home: it shows the homepage (institutional buy-side page) in Portuguese.
- Never auto-translate copy. If a page exists in one language only, flag it.

---

## SEO and discoverability (default for every new or changed page)

- Every public page has an entry in `SITE_PAGES` in `lib/seo/pages.ts` and uses `generateMetadata` with `pageMetadata(path, locale)`. Its title and description go in `messages/<locale>.json` under `meta.<metaKey>`. That one entry puts the page in the sitemap, hreflang, canonical URLs, the language switcher and the `/pt` routing. Do this in the same change that adds the page; don't wait to be asked.
- Pages are indexable by default. The only exception is a page marked `experiment: true` (noindex, out of the sitemap).
- When an experiment page ships its final version, remove `experiment: true` in that same change so it becomes indexable automatically. Don't ask first. This applies to `/en/portugal-deal-access`: it is noindex until its final version ships, then indexable.
- Blog posts: one markdown file in `content/blog/<locale>/`. See README.

---

## Before writing any code

1. Read DESIGN.md and bottega-product-doc.md
2. Read relevant existing files in the codebase
3. Write a plan — wait for approval before implementing
4. Build one step at a time — never jump ahead

---

## Working style

Suggest the fastest path to the goal, regardless of how direct it is. If a quick fix exists (SQL editor, dashboard action, config change), lead with that. Mention the cleaner long-term solution briefly after, only if it's worth doing.
