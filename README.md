# PossessionPack

England-only Section 8 and Form 4A preparation packs for landlords. Next.js 16, React 19, MongoDB, Dodo Payments, `pdf-lib` PDF generation.

The product is a **document preparation service**, not a law firm. It checks the answers, calculates dates, prepares a field-by-field completion sheet for the prescribed form, and generates a certificate of service and evidence pack. It does not replace Form 3A or Form 4A and does not provide legal advice.

## Screenshots

![Homepage](docs/screenshots/home.png)
![Section 8 validity checker](docs/screenshots/checker.png)
![Wizard](docs/screenshots/wizard.png)
![Checkout](docs/screenshots/checkout.png)

## Design system

- **60%** warm paper/cream (`#f8f1e3`) — page surfaces and reading areas.
- **30%** deep forest (`#143d2e`) — header, footer, dark feature bands, featured pricing, primary buttons.
- **10%** lime (`#c9f27a`) — primary CTAs, active states, small accents and highlights.
- **Cards are flat**: no border, no shadow, no glow. Separation comes from tonal background changes (paper, paper-deep, surface, forest).
- Inputs keep a single accessible wire; tables use horizontal rules, not boxed cards.
- No decorative shadows. Only the focus ring uses a shadow.

## Trust and conversion pages

- `/sample-pack` — the full Section 8 pack for a generic case, watermarked, no email required. Regenerate with `pnpm sample:pdf` after any rules or PDF change.
- `/cookies` — essential storage and Dodo Payments third-party cookies.
- `/security` — data minimisation, access, retention and subprocessors.
- `/legal-updates` — dated rules and form review log.
- `/faqs` — consolidated product, Section 8, Form 4A, payment and legal FAQs.
- `/contact` — support cards for order lookup, sample pack and FAQs.

## What is in the app

- Marketing site with SEO pages, guides, pricing, legal pages and structured data.
- Free 12-point Section 8 validity checker (no signup).
- Guided Section 8 wizard (tenancy, grounds, compliance, service) with live readiness score.
- Guided Form 4A rent-increase wizard with live date calculation.
- Dodo Payments hosted checkout (GBP), server-side payment verification, Standard Webhooks handler and a mock mode for local testing.
- PDF pack generation with `pdf-lib`, zipped with `jszip`.
- Secure 30-day download tokens; order lookup; admin dashboard.
- MongoDB persistence with an in-memory fallback for local development.
- Vitest tests for the rules engine.

## Quick start

```bash
pnpm install --allow-build=esbuild
cp .env.example .env.local
# For local demo only: set ALLOW_MOCK_PAYMENTS=true in .env.local
pnpm dev
```

Open http://localhost:3000.

With no `MONGODB_URI`, `PAYMENTS_MODE=mock` and `ALLOW_MOCK_PAYMENTS=true`, the app uses an in-memory store and a test payment button. This is enough to test the full flow:

1. `/section-8-notice/validity` — run the checker.
2. `/build/section-8` — complete the wizard.
3. Checkout — click **Simulate payment and generate pack**.
4. `/order/[token]` — download the ZIP and individual PDFs.

The in-memory store resets when the dev server restarts.

## Environment

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL, sitemap, OG. No trailing slash. |
| `MONGODB_URI` | Production | MongoDB Atlas connection string. If absent, in-memory store. |
| `PAYMENTS_MODE` | Yes | `mock` or `dodo`. |
| `ALLOW_MOCK_PAYMENTS` | Local only | Must be `true` for the mock payment button. Never set in production. |
| `DODO_PAYMENTS_ENVIRONMENT` | Dodo | `test_mode` (sandbox) or `live_mode` (production). |
| `DODO_PAYMENTS_API_KEY` | Dodo | Server API key from the Dodo Payments dashboard. |
| `DODO_PAYMENTS_WEBHOOK_KEY` | Dodo | Standard Webhooks signing secret (`whsec_...`). |
| `DODO_PRODUCT_SECTION8` | Dodo | One-time Product ID for the Section 8 Pack (`pdt_...`). |
| `DODO_PRODUCT_RENT_INCREASE` | Dodo | One-time Product ID for the Form 4A Rent Increase Pack (`pdt_...`). |
| `DODO_PAYMENTS_CURRENCY` | No | Default `GBP`. |
| `RESEND_API_KEY` | No | Transactional receipts and checklist email. |
| `EMAIL_FROM` | No | Verified Resend sender. |
| `ADMIN_TOKEN` | No | Enables `/admin?token=...`. |
| `NEXT_PUBLIC_LEGAL_ENTITY` | No | Shown in the footer and legal pages. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Support email. |
| `NEXT_PUBLIC_COMPANY_ADDRESS` | Recommended | Postal address shown in the footer and contact page. |
| `NEXT_PUBLIC_COMPANY_NUMBER` | No | Company number, if applicable. |

## Dodo Payments and GBP

The app creates Dodo Payments hosted checkout sessions (`client.checkoutSessions.create`) in `GBP` by default. Create two one-time products in your Dodo Payments dashboard (Section 8 Notice Pack at £39 and Rent Increase Pack at £29) and set `DODO_PRODUCT_SECTION8` and `DODO_PRODUCT_RENT_INCREASE` to their `pdt_...` IDs.

**Never** trust a status or amount sent by the browser. Both the return verifier (`/api/payments/verify`) and webhook handler (`/api/payments/webhook`) verify payment state directly with Dodo Payments before unlocking downloads.

### Webhook

Add the webhook URL in Dodo Payments:

```
https://possessionpac.uk/api/payments/webhook
```

Subscribe to `payment.succeeded` (and optionally `payment.failed`). Set `DODO_PAYMENTS_WEBHOOK_KEY` to the Standard Webhooks signing secret (`whsec_...`) from the Dodo Payments dashboard. The handler verifies the raw body signature (`webhook-id`, `webhook-signature`, `webhook-timestamp`), marks the order paid and generates the pack idempotently.

## MongoDB

Use MongoDB Atlas. Set `MONGODB_URI` and optionally `MONGODB_DB` (default `possessionpack`).

The `Order` collection stores the case data, the calculated result, the payment reference and the generated documents. Documents are stored as Buffers in the order. A pack is small (a few hundred KB), so this is safe under MongoDB's 16 MB document limit. If you expect much larger files, move the PDFs to S3 or GridFS.

Indexes are created by the schema: `orderId`, `accessToken`, `downloadToken`, `providerOrderId`, `email`, `status`.

## Payment and fulfilment flow

```
Wizard → POST /api/orders (validates, calculates, stores pending)
       → /checkout/[orderId]?t=accessToken
       → POST /api/payments/dodo (creates Dodo checkout session)
       → Dodo Payments Hosted Checkout
       → return to /checkout/[orderId]?t=accessToken&returned=1&payment_id=...
       → POST /api/payments/verify (Dodo API check) + POST /api/payments/webhook (Standard Webhooks)
       → mark paid → generate PDFs/ZIP → save documents
       → /order/[downloadToken]
```

If generation fails after payment, the order is marked `paid` with `documentsStatus: failed`. The success page shows a **Generate my pack now** button (`POST /api/documents/retry`). The webhook also attempts fulfilment.

## PDF packs

Every order produces one combined PDF (`00-Complete-…`, cover + contents) plus the same sections as separate files, zipped with a README.

- **Section 8:** case summary with key dates; Form 3A completion sheet mapped to the official question numbers (1.1–5.7), with question 4.1 boxes pre-ticked and the **official GOV.UK legal wording** for each ground (question 4.2, Crown copyright, OGL); validity checklist with readiness score; evidence checklist, arrears schedule pre-filled with rent due dates, and service record (N215); next steps and sources.
- **Form 4A:** case summary; start-date calculation (2 months, 52/53 weeks, rent day per Note A); completion sheet (1.1–4.7, charges table, signature); eligibility check and tribunal explainer; covering letter, service record and next steps.

Packs are recalculated from the stored answers at generation time, so they always use the current rules engine. The builder is in `src/lib/pdf/builder.ts` (pdf-lib, Helvetica/WinAnsi). The ground wording lives in `src/lib/legal/ground-wording.ts`, generated from the GOV.UK PDF; regenerate it if GOV.UK reissues the document.

The pack is deliberately a **completion pack**, not a facsimile of the government form. The landlord copies the answers onto the current prescribed form.

## SEO

- Server-rendered pages, unique metadata, canonical URLs.
- `sitemap.xml` and `robots.txt` generated by Next.js.
- JSON-LD: Organization, WebSite, BreadcrumbList, Service, Offer, FAQPage, Article.
- Visible "last reviewed" dates, editorial policy, citations to GOV.UK / legislation.gov.uk / NRLA.
- No fake reviews, no invented solicitor credentials, no doorway pages.
- Compact pages target specific bottom-of-funnel phrases; guides target the informational cluster.
- `/build`, `/checkout`, `/order` and `/admin` are `noindex` and disallowed in `robots.txt`.

Before launch:
1. Verify the current Form 3A/4A and the rules table with a housing solicitor.
2. Close the open questions in `research/legal-open-questions.md`.
3. Add your company details to the legal pages.
4. Set up Google Search Console and submit the sitemap.
5. Check the money phrases in Google Keyword Planner.

## Verification

The final build was checked with:

- `pnpm test` — 26 rules, date and signature tests pass.
- `pnpm typecheck` — clean.
- `pnpm build` — production build passes.
- Full sitemap crawl — 30 public URLs, no broken internal links, one H1 each, unique titles and descriptions, valid canonicals and JSON-LD.
- Accessibility — axe-core (WCAG 2.0/2.1/2.2 A/AA) reports **0 violations** on the homepage, Section 8 hub, checker, wizard, pricing, a guide, the terms page and the new sample, cookies, security, legal-updates and FAQs pages, at desktop and 390px mobile.
- Mobile layout — no horizontal overflow at 390px on the key pages.
- Payment flow — UI wizard → order creation → mock payment → PDF generation → ZIP download tested end to end.
- Security — mock payments are disabled unless `ALLOW_MOCK_PAYMENTS=true`; a separate instance with the flag unset correctly disabled checkout and returned 404 from the mock endpoint.

## Tests

```bash
pnpm test
pnpm typecheck
pnpm build
```

The tests cover every ground's notice period and mandatory/discretionary type, the GOV.UK worked example, the Ground 8 threshold (monthly, fortnightly), the first-year rule, the deposit bar and its 7A/14 exemption, Breathing Space, postal service, and the Form 4A 52/53-week and rent-day rules.

## Deploy

### Vercel + MongoDB Atlas

1. Create an Atlas cluster and a database user. Allow the Vercel IP range or use a network access rule.
2. Import the repo into Vercel.
3. Add the environment variables.
4. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
5. Set `PAYMENTS_MODE=dodo`, `DODO_PAYMENTS_ENVIRONMENT=live_mode`, and your Dodo Payments API key, webhook key, and product IDs.
6. Add the Dodo Payments webhook.
7. Deploy. The app uses the Node.js runtime for API routes because of MongoDB, `pdf-lib` and `jszip`.

### Serverless caveats

- The in-memory store is for local development only. Production must use MongoDB.
- The rate limiter is in-memory and per-instance. For production, use Upstash Redis or a MongoDB-backed limiter.
- Pack generation runs in the request. If it becomes slow, move it to a queue (e.g. Inngest, Trigger.dev) and email the download link.

## Research

The research pack is in `research/`:

- `market.md` — market size, buyer segments, price ladder, gap.
- `competitors.md` — Bracton, TenancyPilot, LetSentry, RentersActReady, TLA, CourtPilot, solicitors.
- `keywords.md` — 96-query UK autocomplete sweep, money phrases and page mapping.
- `legal.md` — England-only Section 8 / Form 4A rules and validity blockers.
- `legal-open-questions.md` — what a solicitor must sign off before live payments.
- `seo.md` — November 2026 core update, September 2026 spam update, Helpful Content, E-E-A-T and Compact Keywords.
- `ux.md` — personas, journey, wizard and trust design.

## Project structure

```
src/
  app/                 routes, metadata, sitemap, robots, API routes
  components/          UI, header/footer, checker, wizards, checkout
  content/guides.ts    guide content and metadata
  lib/
    legal/             grounds, Section 8 rules, Form 4A rules
    pdf/               PDF builder and pack builders
    payments/          Dodo Payments client and Standard Webhooks verification
    models.ts          Mongoose models
    store.ts           Mongo/in-memory data layer
    validation.ts      Zod schemas
    seo.ts             metadata and JSON-LD helpers
research/              market, legal, competitor, SEO, UX and keyword research
tests/                 Vitest rules tests
```

## Legal and compliance checklist before taking live payments

- [ ] Housing solicitor review of the rules table, grounds, notice periods and copy.
- [ ] Confirm the current Form 3A and Form 4A field lists and legal-wording document.
- [ ] Confirm the deposit-protection exceptions and the "How to Rent" position.
- [ ] Professional indemnity insurance quote.
- [ ] ICO registration/fee and final retention schedule.
- [ ] Consumer Contracts Regulations wording at checkout (immediate download waiver).
- [ ] Company details, trading address and VAT position on the legal pages.
- [ ] Dodo Payments live products, webhook and payout account verified.
- [ ] Refund and chargeback process.
- [ ] Penetration/security review of the download tokens and admin route.

## Licence

Private project. All rights reserved. The legal content is original but relies on public government and NRLA sources; check the current terms before reproducing third-party material.
# PossessionPack
