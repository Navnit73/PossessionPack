# Market research — England landlord possession documents

**Date:** 29 November 2026. **Scope:** England private rented sector (PRS).

## 1. Market size and timing

| Metric                                            | Figure                                        | Source / confidence                                                                                    |
| ------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Private landlords in the UK                       | ~2.3 million                                  | Industry estimate (Manage My Properties / PRS data) — medium confidence; England is the largest market |
| Privately rented homes                            | ~4.6 million                                  | Same industry estimate — medium confidence                                                             |
| Letting agents / branches                         | ~20,000                                       | Industry estimate — low/medium confidence                                                              |
| Section 21 abolished                              | 1 May 2026                                    | GOV.UK — high confidence                                                                               |
| Typical solicitor fee to issue a Section 8 notice | £300–£399 + VAT                               | Attwells / TLA / Expert Landlord Solicitors — high confidence                                          |
| Typical total eviction cost                       | ~£3,000 including court fees and bailiffs     | TLA / Landlord Zone — medium confidence                                                                |
| Court claim fee                                   | £404                                          | HMCTS via TLA — high confidence                                                                        |
| Bailiff fee                                       | £148                                          | HMCTS via TLA — high confidence                                                                        |
| Civil penalty for invalid notice / ground misuse  | up to £7,000; up to £40,000 for serious cases | NRLA, Oct 2026 — high confidence                                                                       |

The trigger is unusually strong: a legal change that affects every private landlord in England, a new prescribed form, a new rent-increase form, new information duties, and a large group of landlords who have never had to use Section 8 before.

## 2. Buyer segmentss

| Segment                                      | Size / profile                                       | Pain                                                                                          | Willingness to pay                                     |
| -------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Self-managing landlord with arrears**      | 1–3 properties; no agent; urgent                     | Tenant owes rent; needs a valid notice this week; does not want a £300 solicitor bill         | High — £39 is an easy yes against £3,000 eviction cost |
| **Small portfolio landlord**                 | 2–10 properties; uses spreadsheets or cheap software | Has to serve notices occasionally; wants a repeatable, correct process; may also need Form 4A | Medium–high — £39 per pack or £59 bundle               |
| **Landlord selling / moving in**             | Any size; planned possession                         | Ground 1/1A rules, 4-month notice, first-12-months ban, re-letting restriction                | High — planned, less price-sensitive                   |
| **Letting agent**                            | ~20k branches; handles possession for clients        | Needs a white-label pack and audit trail; cannot afford invalid notices                       | High — but longer sales cycle                          |
| **Accidental landlord / first-time evictor** | 1 property; emotionally stressed                     | Does not know the forms changed; worried about doing it wrong                                 | Medium — needs education and reassurance               |

The first two segments are the beachhead. They search with urgent, specific intent and can pay by card immediately.

## 3. Demand signals

From the 96-query Google autocomplete sweep (`research/autocomplete.json`):

- `section 8 notice` produces 57 unique suggestions, including `section 8 notice template gov pdf`, `section 8 notice grounds`, `section 8 notice rent arrears`, `section 8 notice to sell property`, `section 8 notice cost`, `section 8 notice how to serve`, `section 8 notice validity checker`.
- `rent increase notice` and `section 13 notice` are separate, high-intent clusters with heavy `template` and `form 4a` demand.
- `renters rights act` is a large news/education cluster; `form 4a` and `form 3a` are the transactional sub-clusters.
- **Critical keyword trap:** standalone `form 3a` and `form 4a` are polluted by EPF India, death certificates, and driving licences. The money phrases must be qualified: `section 8 form 3a`, `rent increase form 4a`, `section 13 notice form 4a`.
- Free-intent is loud: `section 8 notice template free download`, `form 4a template free download`. These searchers are not the primary buyer; the paid buyer is looking for `how to serve`, `validity`, `cost`, `grounds`, and `form 3a` completion help.

We do not claim exact monthly volumes. Google Trends is blocked without an Ads account, and no paid keyword tool was used. Search bands are estimates to be validated in Keyword Planner.

## 4. Willingness to pay: the price ladder

| Alternative             | Price                | What the buyer gets                                                                                                   | Gap                                                      |
| ----------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Free GOV.UK Form 3A     | £0                   | Blank prescribed form + guidance                                                                                      | No validity check, no date calculation, no evidence pack |
| Free template site      | £0                   | Static PDF/Word, often stale                                                                                          | High risk of invalid notice; no service proof            |
| Bracton possession pack | £59 one-time         | Four Section 8 ground notices, PDF + Word, solicitor-drafted                                                          | Template pack, not a guided validity/evidence workflow   |
| Bracton single document | £29–£49              | One document                                                                                                          | Same                                                     |
| Bracton membership      | £29/mo               | All documents, updates                                                                                                | Subscription; overkill for a one-off eviction            |
| CourtPilot              | £97                  | Court claim toolkit                                                                                                   | Post-notice, not the notice itself                       |
| Solicitor               | £300–£650 per notice | Drafting + advice                                                                                                     | Expensive, slower, but trusted                           |
| **Our Section 8 pack**  | **£39**              | Guided wizard, validity check, date calculation, Form 3A completion sheet, certificate of service, evidence checklist | Clear middle ground                                      |

The £39 price is deliberately below Bracton's £59 bundle and far below a solicitor, while offering more **process certainty** than a template.

## 5. The market gap

The market is not short of Section 8 templates. It is short of a **guided, validity-first preparation pack** that:

1. Checks whether the landlord can use the ground at all.
2. Calculates the notice period and earliest court date from the longest ground.
3. Flags the deposit, EPC, gas, EICR, licensing, information-sheet and service blockers.
4. Produces the facts and particulars in the right structure.
5. Produces a certificate of service and an evidence checklist.
6. Does not pretend to be a law firm.

That is the product. It is a **workflow and evidence product**, not a template shop.

## 6. Risks

- **Legal accuracy:** the rules change; a wrong output can cause real loss. Mitigate with a versioned rules table, citations, solicitor review of copy, disclaimers, and a "check before serving" step.
- **Competition:** Bracton is well-funded and content-strong; TenancyPilot is building a generator; LetSentry and RentersActReady own cheap compliance dashboards. Differentiate on the validity/evidence outcome and the free checker.
- **SEO:** the niche is full of authoritative sites (GOV.UK, NRLA, Shelter, solicitors). Do not chase head terms. Win compact, specific, bottom-of-funnel phrases with genuinely useful pages.
- **Trust:** legal YMYL content requires strong E-E-A-T. No fake reviews, no invented solicitor credentials, no "guaranteed valid" claims. Show sources, dates, methodology, and limits.
- **Payments:** Razorpay must be configured for GBP/international cards. Provide a mock mode for local development and document the merchant-account requirement.

## 7. Go-to-market

1. **Free Section 8 validity checker** — the lead magnet. It gives a real answer in 2 minutes and captures email optionally.
2. **Compact SEO pages** — one page per specific phrase, each with the tool/checklist above the fold and a CTA.
3. **Guides** — longer, cited articles for the informational cluster, linked down to the money pages.
4. **Landlord communities** — Facebook groups, r/uklandlords, NRLA/TLA forums; share the checker, not spam.
5. **Partner channel** — letting agents and solicitors who do not want the £39 notice work but want the £650 possession claim.
6. **Paid search later** — only after conversion is proven; legal keywords are expensive.
