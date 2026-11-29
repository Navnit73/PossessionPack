# Keyword map — Google autocomplete evidence, UK

**Sweep date:** 29 November 2026. **Market:** UK (`hl=en-GB`, `gl=uk`). **Method:** 96 Google autocomplete queries across 12 seeds and 8 modifiers. This is a **demand signal**, not measured search volume.

Raw data: `research/autocomplete.json`.

## 1. What the sweep shows

- `section 8 notice` is the strongest commercial cluster: 57 unique suggestions. The modifiers surface `template`, `grounds`, `rent arrears`, `to sell property`, `cost`, `how to serve`, and `validity`.
- `section 8 grounds` has a clear sub-cluster around `grounds 8 10 and 11`, `ground 1a`, and `notice periods`.
- `rent increase notice` and `section 13 notice` are separate, high-intent clusters with heavy `template` and `form 4a` demand.
- `renters rights act` is a large education/news cluster. The transactional sub-clusters are `information sheet 2026`, `form 3a`, `form 4a`.
- **Trap:** standalone `form 3a` and `form 4a` are dominated by unrelated results (EPF India, police forms, death certificates, driving licences). Never target those unqualified. Use `section 8 form 3a`, `rent increase form 4a`, `section 13 notice form 4a`.
- **Free intent is loud:** `section 8 notice template free download`, `form 4a template free download`. Do not build the paid page around these; use a comparison/guide page and let the free checker capture the intent.

## 2. Money keywords and page mapping

| # | Phrase (autocomplete evidence) | Intent | Target page | Priority | Why |
|---|---|---|---|---|---|
| 1 | `section 8 notice form 3a` | Transactional | `/section-8-notice/form-3a` | P0 | Exact form + exact problem; high conversion |
| 2 | `section 8 notice grounds` | Transactional / research | `/section-8-notice/grounds` | P0 | Buyer is choosing a ground; tool can help |
| 3 | `section 8 notice rent arrears` | Transactional / urgent | `/section-8-notice` | P0 | Highest-urgency segment |
| 4 | `section 8 notice validity checker` | Transactional | `/section-8-notice/validity` | P0 | Perfect lead magnet; demonstrates the engine |
| 5 | `section 8 notice how to serve` | Transactional | `/guides/how-to-serve-a-section-8-notice` | P0 | Service evidence is a real gap |
| 6 | `form 4a rent increase` | Transactional | `/rent-increase-notice/form-4a` | P0 | Exact form + outcome |
| 7 | `section 13 notice to increase rent` | Transactional | `/rent-increase-notice` | P0 | Statutory name; high intent |
| 8 | `renters rights act information sheet 2026` | Transactional / compliance | `/renters-rights-act-information-sheet` | P0 | Huge RRA cluster; free checklist |
| 9 | `written statement of terms renters rights act` | Transactional / compliance | `/written-statement-of-terms` | P0 | New duty; high confusion |
| 10 | `section 8 notice to sell property` | Transactional | `/section-8-notice/grounds` | P1 | Ground 1A; planned, less price-sensitive |
| 11 | `section 8 ground 1a` | Transactional | `/section-8-notice/grounds` | P1 | Specific ground; high intent |
| 12 | `section 8 grounds 8 10 and 11` | Transactional | `/section-8-notice/grounds` | P1 | Arrears bundle; worked example |
| 13 | `section 8 notice period` | Research / transactional | `/section-8-notice` | P1 | Notice-period table |
| 14 | `section 8 notice cost` | Commercial | `/section-8-notice` | P1 | Price comparison vs solicitor |
| 15 | `section 8 notice how long to evict` | Research | `/guides/section-8-validity-checklist` | P1 | Timeline content; link to pack |
| 16 | `section 8 notice template gov pdf` | Free intent | `/guides/form-3a-common-mistakes` | P1 | Intercept stale-template risk; do not pretend to be GOV.UK |
| 17 | `form 4a notice to increase rent` | Transactional | `/rent-increase-notice/form-4a` | P1 | Exact form wording |
| 18 | `section 13 notice form 4a` | Transactional | `/rent-increase-notice/form-4a` | P1 | Form number + statute |
| 19 | `rent increase notice period` | Research | `/rent-increase-notice` | P1 | 2-month rule |
| 20 | `rent increase rules 2026` | Research | `/guides/rent-increase-rules-2026` | P1 | Education cluster |
| 21 | `section 8 notice template free` | Free intent | `/guides/section-8-validity-checklist` | P2 | Capture, but do not build paid page on it |
| 22 | `serving section 8 notice by email` | Research | `/guides/how-to-serve-a-section-8-notice` | P2 | Service methods |
| 23 | `serving section 8 notice on joint tenants` | Research | `/guides/how-to-serve-a-section-8-notice` | P2 | Common mistake |
| 24 | `section 8 notice to quit` | Confused intent | `/section-8-notice` | P2 | Correct the misconception |
| 25 | `form 3a guidance for landlords` | Research | `/section-8-notice/form-3a` | P2 | Field help |

## 3. Negative keywords (do not target)

- `form 3a` / `form 4a` unqualified — EPF India, police forms, death certificates, driving licences.
- `section 21 notice` — abolished in England from 1 May 2026; only use a comparison page, not a product.
- `section 8 notice template free download` as a **primary paid page** — free-intent, low conversion; use a guide/checker.
- Scotland, Wales, Northern Ireland — out of scope.
- `section 8 of limitation act`, `section 8 company`, `section 8 housing benefit` — wrong topic.
- `eviction help` / `tenant rights` — wrong side of the market; do not mix tenant and landlord intent.

## 4. Compact page standards

For each P0 page:

- **Primary phrase in H1**, title, URL, first 100 words, one subheading, one internal link.
- **300–500 words** of unique copy (guides can be 1,200–1,800).
- **One interactive element**: checker, calculator, ground selector, notice-period table, or completion sheet preview.
- **CTA above the fold and at the bottom**: "Check your notice free" or "Build my pack — £39".
- **Sources**: GOV.UK, legislation.gov.uk, NRLA. Visible "Last reviewed" date.
- **No doorway variants.** Do not create `/section-8-notice-rent-arrears`, `/section-8-notice-arrears`, `/section-8-notice-unpaid-rent` as separate pages. One strong page with a section on arrears.

## 5. Internal linking

```
Home
 ├── /section-8-notice (hub)
 │    ├── /section-8-notice/form-3a
 │    ├── /section-8-notice/grounds
 │    └── /section-8-notice/validity
 ├── /rent-increase-notice (hub)
 │    └── /rent-increase-notice/form-4a
 ├── /guides (hub)
 │    ├── how to serve
 │    ├── rent arrears evidence
 │    ├── validity checklist
 │    ├── rent increase rules
 │    ├── RRA landlord checklist
 │    └── form 3a mistakes
 └── /pricing
```

Every guide links down to the relevant pack. Every pack page links up to the guide and across to the other product.

## 6. Validation before build

1. Paste the P0/P1 phrases into Google Keyword Planner (UK, English).
2. Check the top 3 SERPs in incognito, UK:
   - Tools/services/products → compact, proceed.
   - Articles/forums only → do not build a paid page; build a guide instead.
3. Check Google autocomplete again in 30 days; the RRA cluster is still moving.
4. Track which phrases produce paid orders, not just clicks.
