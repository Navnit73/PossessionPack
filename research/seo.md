# SEO and content strategy — white-hat, E-E-A-T first

**Date:** 29 November 2026.

## 1. What Google is currently rewarding and punishing

Research as of November 2026:

- **November 2026 core update** — Google's third core update of 2026, rolling out from 10 November. Core updates are broad changes to ranking systems, not a checklist; Google's guidance is to focus on people-first, reliable, original content.
- **September 2026 spam update** — completed 8 October 2026; scaled content abuse, doorway pages, cloaking, and copied content were in scope.
- **Helpful Content System** — no longer a separate system. Since March 2024 it has been integrated into core ranking systems. The guidance still applies: people-first, original, demonstrable experience, clear sourcing, no search-engine-first filler.
- **YMYL / legal** — possession is a high-stakes legal topic. Google's quality rater guidelines treat legal and financial content as YMYL, so E-E-A-T signals matter more than in a hobby niche.
- **Spam policies to avoid:** scaled content abuse, doorway pages, keyword stuffing, cloaking, site reputation abuse, expired-domain abuse, thin affiliate content, misleading structured data.

Sources:
- Google Search Central, *Core updates* — https://developers.google.com/search/docs/appearance/core-updates
- Google Search Central, *Spam policies* — https://developers.google.com/search/docs/essentials/spam-policies
- Google Search Central, *Creating helpful, reliable, people-first content* — https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google Search Central, *Search Essentials* — https://developers.google.com/search/docs/essentials
- Search Engine Land / Search Status Dashboard for the November 2026 core update and September 2026 spam update (secondary reporting)

## 2. The Compact Keywords method

Source: Edward Sturm, *Compact Keywords* — https://edwardsturm.com/compact-keywords/

The method in one sentence: **one page per specific, bottom-of-funnel phrase typed by someone who already knows what they want and is choosing who to pay.**

Rules we will follow:

1. **Specificity over volume.** A phrase like `section 8 notice form 3a` beats `section 8 notice`.
2. **300–500 words per compact page**, one idea, one keyword, CTA above the fold and at the bottom.
3. **The 30-second SERP test.** If the top 3 results are tools, shops, services, or products → compact. If they are articles explaining the topic → blog SEO, not a compact page.
4. **Hub and spoke.** A hub (`/section-8-notice`) links to every compact page; each compact page links back and to the relevant paid pack.
5. **No doorway pages.** Each page must have a unique tool, checklist, calculator, worked example, or answer — not a reworded variant of the same text.
6. **Kill list:** head terms, `free download`, `crack`, competitor brands, `what is`, `best/top/review`, wrong geography, anything we cannot serve in one click.

## 3. Page plan

### 3.1 Compact money pages (bottom of funnel)

| URL | Primary phrase | Intent | Unique value on the page | CTA |
|---|---|---|---|---|
| `/section-8-notice` | section 8 notice | Transactional / urgent | 2026 rules, notice-period table, validity checklist, free checker | Build pack £39 |
| `/section-8-notice/form-3a` | section 8 notice form 3a | Transactional | Field-by-field Form 3A guide, common mistakes, completion sheet | Build pack £39 |
| `/section-8-notice/grounds` | section 8 grounds | Transactional / research | Interactive ground selector, notice periods, evidence needed | Check ground / build pack |
| `/section-8-notice/validity` | section 8 notice validity checker | Transactional | Free 12-point checker with result | Build pack £39 |
| `/rent-increase-notice` | rent increase notice | Transactional | 2026 Section 13 rules, date calculator, tenant challenge explainer | Build pack £29 |
| `/rent-increase-notice/form-4a` | rent increase form 4a | Transactional | Form 4A completion guide, 12-month rule, worked example | Build pack £29 |
| `/renters-rights-act-information-sheet` | renters rights act information sheet | Transactional / compliance | What it is, who must get it, deadline, proof of service | Free checklist / bundle |
| `/written-statement-of-terms` | written statement of terms renters rights act | Transactional | What must be included, timing, penalties | Free checklist / bundle |

### 3.2 Educational hub (informational)

| URL | Phrase | Purpose |
|---|---|---|
| `/guides/how-to-serve-a-section-8-notice` | how to serve a section 8 notice | Service methods, evidence, deemed service, mistakes |
| `/guides/section-8-rent-arrears-evidence` | section 8 rent arrears evidence | Rent schedule, Ground 8 threshold, hearing risk |
| `/guides/section-8-validity-checklist` | section 8 notice validity | 12-point checklist with sources |
| `/guides/rent-increase-rules-2026` | rent increase rules 2026 | Section 13, 12-month rule, tribunal challenge |
| `/guides/renters-rights-act-landlord-checklist` | renters rights act landlord checklist | Phase 1 changes, deadlines, forms |
| `/guides/form-3a-common-mistakes` | form 3a mistakes | Worked examples, stale forms, wrong periods |

### 3.3 Supporting pages

- `/pricing` — product comparison, what's included, refund policy.
- `/about` — who runs it, why, editorial standards, no fake credentials.
- `/editorial-policy` — how we research, update, correct, and review.
- `/contact` — support email, response time.
- `/privacy`, `/terms`, `/refunds`, `/disclaimer`, `/accessibility`.

## 4. On-page standards

Every indexable page:

- Unique `<title>` (50–60 chars), meta description (140–160 chars), canonical.
- One `<h1>` that matches the search intent, not a keyword-stuffed variant.
- A clear answer in the first 100 words.
- At least one **interactive or original element**: checker, calculator, table, worked example, downloadable checklist, or decision tree.
- Cited sources with links to GOV.UK / legislation.gov.uk / NRLA.
- `datePublished` and `dateModified`; visible "Last reviewed" date.
- Author/editorial byline linked to `/editorial-policy`, not a fake person.
- Internal links: hub → spoke, spoke → paid pack, guide → compact page.
- No keyword stuffing. Use the phrase naturally in H1, title, first paragraph, one subheading, and anchor text.
- No hidden text, no cloaking, no auto-generated doorway variants.
- Mobile-first: readable at 360px, tap targets ≥ 44px, no intrusive interstitials.

## 5. Structured data

Use JSON-LD, only where it is accurate:

- `Organization` + `WebSite` on the homepage.
- `BreadcrumbList` on every inner page.
- `Service` + `Offer` on the pricing and product pages (price, currency, availability).
- `FAQPage` only where the FAQ is visible on the page and genuinely useful.
- `Article` on guides (headline, datePublished, dateModified, author = organization or named editor, publisher).
- `HowTo` on the serving guide (steps must match the visible content).
- `Product` with `AggregateRating` only if real reviews exist. Do not invent ratings.

## 6. E-E-A-T plan (honest version)

We do not have a solicitor on staff, so we will not pretend to. Instead:

- **Experience:** the product is built around real landlord workflows; show worked examples and explain the checks.
- **Expertise:** cite primary sources; explain the law in plain English; show the rules table and its date.
- **Authoritativeness:** link to GOV.UK, legislation.gov.uk, NRLA, Shelter; publish an editorial policy; correct errors publicly.
- **Trust:** clear company details, contact route, refund policy, privacy policy, no fake testimonials, no "guaranteed valid" claims, explicit "not legal advice" disclaimer.
- **Review:** a named "legal review" partner can be added later. Until then, do not claim one. The byline is "PossessionPack editorial team" with a methodology link.

## 7. Technical SEO

- Server-rendered HTML for all public pages (Next.js server components).
- `sitemap.xml` includes public pages only; excludes `/build`, `/checkout`, `/order`, `/admin`, `/api`.
- `robots.txt` allows public pages; disallows private routes.
- Canonical host from `NEXT_PUBLIC_SITE_URL`.
- No index bloat: no tag archives, no search-result pages, no duplicate location pages.
- Core Web Vitals: system fonts, minimal JS, no heavy client libraries on marketing pages.
- 404 page with useful links; 301s for any changed URLs.
- Open Graph image and favicon.

## 8. Content quality guardrails

Before publishing a page, ask:

1. Does this page help a landlord do something they cannot do with a blank GOV.UK form?
2. Is there a unique table, calculator, checklist, or worked example?
3. Would a solicitor be comfortable with the accuracy and the caveats?
4. Is the page distinct from every other page on the site?
5. Does it avoid promising a legal outcome?

If the answer is no, do not publish. A smaller site with 12 genuinely useful pages is safer than 100 doorway pages.

## 9. Measurement

- Google Search Console: impressions, CTR, average position for the money phrases; watch for manual actions.
- Conversion: checker completion → email capture → pack purchase.
- Content: which compact pages produce paid orders, not just traffic.
- Quality: refund rate, support questions, and "invalid notice" complaints are negative signals.
- No black-hat link building. Earn links through the free checker, original data, and landlord-community participation.
