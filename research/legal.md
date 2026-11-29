# Legal research — England possession and rent-increase notices

**Research date:** 29 November 2026. **Scope:** England only. Wales and Scotland have separate regimes and are explicitly out of scope.
**Status:** product copy and rules-engine input, not legal advice. All rules must be re-checked against GOV.UK before each release.

## 1. The 2026 change in one paragraph

The Renters' Rights Act 2025 came into force for private landlords in England on **1 May 2026**. It abolished Section 21 no-fault evictions, converted assured shorthold tenancies into assured periodic tenancies, rewrote the Section 8 grounds in Schedule 2 of the Housing Act 1988, introduced new prescribed forms (**Form 3A** for Section 8 notices and **Form 4A** for Section 13 rent increases), and created a new written-information duty supported by the **Renters' Rights Act Information Sheet 2026**. Section 8 is now the only route to possession without the tenant's agreement.

Sources:
- GOV.UK, *Renters' Rights Act: an overview for landlords* — https://www.gov.uk/guidance/renters-rights-act-an-overview-for-landlords
- GOV.UK, *Implementing the Renters' Rights Act 2025: our roadmap* — https://www.gov.uk/government/publications/renters-rights-act-2025-implementation-roadmap
- NRLA, *Section 8 notices: a guide for landlords in England* (published 23 Oct 2026) — https://www.nrla.org.uk/resources/ending-your-tenancy/section-8-notice

## 2. Section 8 notices

### 2.1 Form

- Private landlords in England must use **Form 3A** for Section 8 notices served on or after 1 May 2026.
- **Form 3** is now for social landlords only. Older forms and older versions of Form 3A are unsafe.
- The notice must include the **full legal text** of every ground relied on, plus the facts supporting each ground.
- GOV.UK publishes the prescribed forms and a separate legal-wording document for the grounds.

Sources:
- GOV.UK, *Assured tenancy forms* — https://www.gov.uk/guidance/assured-tenancy-forms
- Practical Law, *Notice seeking possession ... under section 8* — https://content.next.westlaw.com/practical-law/document/I63ddc76dfd4011e398db8b09b4f043e0/Notice-seeking-possession-under-section-8-of-the-Housing-Act-1988-England
- Tenancy Pilot, *Best Section 8 notice templates for England in 2026* — https://tenancypilot.co.uk/guides/best-section-8-notice-templates-for-england-in-2026-post-section/

### 2.2 Grounds and notice periods (common grounds)

The table below is the rules-engine input. It reflects the NRLA's October 2026 guide and the post-RRA Schedule 2 structure. A product must show the source and a "check before serving" warning next to every row.

| Ground | Plain-English meaning | Type | Minimum notice |
|---|---|---|---|
| 1 | Landlord or close family member wants to move in | Mandatory | 4 months |
| 1A | Landlord intends to sell the property | Mandatory | 4 months |
| 2 | Mortgage lender is repossessing | Mandatory | 4 months |
| 4A | Student HMO needed for new students | Mandatory | 4 months |
| 6 | Redevelopment | Mandatory | 4 months |
| 6B | Enforcement action | Mandatory | 4 months |
| 7 | Death of the tenant | Mandatory | 2 months |
| 7A | Serious antisocial or criminal behaviour | Mandatory | Immediate |
| 8 | At least 3 months' rent arrears (13 weeks if weekly/fortnightly), at notice **and** at hearing | Mandatory | 4 weeks |
| 9 | Suitable alternative accommodation | Discretionary | 2 months |
| 10 | Some rent unpaid | Discretionary | 4 weeks |
| 11 | Persistent late rent payment | Discretionary | 4 weeks |
| 12 | Breach of tenancy (not rent) | Discretionary | 2 weeks |
| 13 | Deterioration of the property | Discretionary | 2 weeks |
| 14 | Nuisance, annoyance or criminal use | Discretionary | Immediate |
| 15 | Deterioration of furniture | Discretionary | 2 weeks |
| 17 | False statement to obtain the tenancy | Discretionary | 2 weeks |

Key rules:
- If more than one ground is used, the **longest** notice period applies to the whole notice.
- Exception: if Ground 7A or Ground 14 is included, court proceedings may begin immediately after service, even if other grounds are also used (GOV.UK Form 3A landlord guidance). For 7A the court cannot make an order until 14 days have passed.
- Grounds 1–8 are mandatory; Grounds 9–18 are discretionary (GOV.UK Form 3A landlord guidance). **Correction (29 Nov 2026 audit):** Ground 9 was previously listed as mandatory and Ground 15 as "false statement"; Ground 15 is deterioration of furniture and the false-statement ground is Ground 17.
- Question 2.1 must be the day after the notice period ends; the period begins on the day of service. GOV.UK example: Grounds 8 and 7 served 1 June 2026 → apply from 1 August 2026.
- Ground 8 ignores Universal Credit housing payments the tenant is entitled to but has not yet received.
- Ground 4A: relevant date must fall between 1 June and 30 September; tenancy entered into no more than 6 months before the tenant was entitled to possession; written statement given before the tenancy.
- Ground 7: proceedings must begin within 12 months of the death (or of the landlord becoming aware, if the court directs).
- Grounds 1 and 1A cannot be used to obtain possession in the first 12 months of a tenancy.
- Grounds 1 and 1A also carry re-letting restrictions: the property cannot be re-let for 12 months after the notice expires.
- A Section 8 notice can be used to start court proceedings for up to **12 months** from service.
- Ground 8 is assessed at **both** the date of service and the hearing.

### 2.3 Validity blockers the product must check

These are the checks that turn a template into a useful product. Each should be a pass / warning / blocker, with a plain-English explanation and a link to the official source.

1. **England only** — the property must be in England.
2. **Assured tenancy** — the tenancy must be an assured periodic tenancy (most private lets after 1 May 2026).
3. **Correct form** — Form 3A, current version, not Form 3.
4. **Correct ground(s)** — ground is available on the facts; Grounds 1/1A not used in the first 12 months; Ground 8 threshold met.
5. **Correct notice period** — longest ground used; ASB exception noted.
6. **Tenant names** — every tenant named on the tenancy is named on the notice, using the legal name on the agreement.
7. **Property address** — full address, including postcode.
8. **Particulars** — facts are specific: rent amount, payment frequency, dates missed, amount owed, breach details.
9. **Deposit** — protected in a government-approved scheme and prescribed information given within 30 days; or deposit returned. From 1 May 2026 the court cannot make a possession order on any ground **except 7A and 14** while this is outstanding (Housing Act 2004 s.215 as amended by RRA 2025 s.26).
9a. **Breathing Space** — if notified that the tenant is in a Debt Respite Scheme breathing space, do not serve on Grounds 8, 10 or 11 (GOV.UK Form 3A guidance).
10. **EPC** — valid EPC given to the tenant.
11. **Gas safety** — current CP12 given to the tenant (where there is a gas installation).
12. **EICR** — electrical installation condition report given to the tenant (every 5 years).
13. **Licensing** — property licensed if a selective/additional/HMO licence is required.
14. **Information sheet** — Renters' Rights Act Information Sheet 2026 served by 31 May 2026 for existing tenancies, and at the start of new tenancies.
15. **Written statement** — for new tenancies from 1 May 2026, the prescribed written information given before the tenancy was agreed.
16. **Retaliatory eviction** — no relevant repair complaint and council improvement notice in the relevant period.
17. **Service evidence** — method allowed by the tenancy, date recorded, proof retained.
18. **Court window** — proceedings issued within 12 months of service.

Sources:
- GOV.UK, *Renters' Rights Act: an overview for landlords* (deposit, possession, rent increases)
- GOV.UK, *Tenancy agreements: written information for your tenant* — https://www.gov.uk/guidance/tenancy-agreements-written-information-for-your-tenant
- LetCompliance, *Landlord move-in pack UK 2026* (checklist framing; secondary source) — https://letcompliance.com/move-in-pack-uk
- LetSentry, *Deposit protection deadline checker* (secondary source) — https://letsentry.co.uk/calculators/deposit-protection-deadline
- NRLA Connect, deemed service discussion — https://connect.nrla.org.uk/t/rra-issued-before-may-1st/4804/2

### 2.4 Service and evidence

- Serve on **every** tenant named on the tenancy.
- Use a method in the written tenancy agreement; otherwise GOV.UK lists: in person (most reliable), delivery to the property, or **registered post**. Email only if the written agreement clearly allows it. Record service on form N215 or by endorsing the copy.
- Record the date, time, method, recipient, and keep evidence: photo of the letter through the door, postal receipt, tracking, witness details, email headers.
- Deemed service can differ from actual service. The product should ask for the **date served** and show the calculation, with a warning to check the tenancy's service clause and deemed-service rules.
- The product should generate a **certificate of service** template, not claim it is conclusive proof.

### 2.5 Penalties and risks

- Local authorities can issue civil penalties of up to **£7,000** for serving an invalid Section 8 notice, relying on a ground without reasonable belief, or using a verbal notice/notice to quit.
- Serious or reckless misuse can attract penalties up to **£40,000**.
- An invalid notice typically costs months of delay and lost rent, plus court fees.
- The product must not encourage or assist illegal eviction. It should link to Shelter/GOV.UK guidance and display a clear warning against changing locks or removing belongings without a court order.

## 3. Form 4A — Section 13 rent increase

Rules:
- A landlord in England must use **Form 4A** ("Landlord's notice proposing a new rent for assured tenancies in the private sector").
- Give at least **2 months' notice**.
- **Form 4A Note A (May 2026)**, verbatim requirements:
  - A2: served at least two months before the new rent starts.
  - A3: the first increase cannot start until **52 weeks** after the tenancy began; later increases need 52 weeks since the previous increase, or **53 weeks** if 52 would put the date more than 6 days before the anniversary of the first increase after 11 February 2003 (question 4.4).
  - A4: the new rent must start **at the beginning of a tenancy period** (e.g. a monthly tenancy from the 20th → the 20th).
- Tribunal: the application must be received before the start date; the tenant never pays more than proposed and does not pay the new rent until the decision.
- Service: agreed method in the written tenancy, else in person, left at the address, or registered post.
- The tenant can challenge the proposed increase at the **First-tier Tribunal** if it is above the open market rent.
- The notice must be served on every tenant.

Sources:
- GOV.UK, *Renters' Rights Act: an overview for landlords* (Form 4A, 2 months)
- TLA, *Section 13 notice: how to complete Form 4A* — https://landlordassociation.org.uk/landlord-documents/section-13-notice/
- NRLA, *Rent increases: assured tenancies* — https://www.nrla.org.uk/resources/managing-your-tenancy/rent-increases-assured-tenancies
- Davis Blank Furniss, *Rent reviews under the RRA 2025* — https://dbf-law.co.uk/insights/rent-reviews-under-the-renters-rights-act-2025-qa-for-landlords-and-agents-in-england/

## 4. Written information and the Information Sheet

- For **new tenancies from 1 May 2026**, the landlord must give the tenant the written information required by **SI 2026/324** before the tenancy is signed or agreed. Failure can lead to a local authority fine of up to **£7,000**.
- For **existing tenancies** with a written agreement before 1 May 2026, the landlord had to give the **Renters' Rights Act Information Sheet 2026** by **31 May 2026**.
- For a tenancy based entirely on a verbal agreement made before 1 May 2026, the landlord must give the written information instead.
- The Information Sheet must be given to every tenant named on the agreement; it can be a printed copy or a PDF attached to email/text.

These are free guides on the site, not paid products, to avoid over-reaching into regulated legal advice.

## 5. Product boundary

The product is a **document preparation and evidence pack**, not a law firm and not legal advice.

- It produces a **Form 3A completion sheet** and a **Form 4A completion sheet** with the facts, dates, grounds, and service evidence. The landlord transfers the final wording onto the current official prescribed form downloaded from GOV.UK.
- It does **not** generate a facsimile of the prescribed form, and it does not claim the output is a valid notice by itself.
- It shows a clear disclaimer, cites GOV.UK, and recommends a solicitor for contested or unusual cases.
- It refuses to process cases outside England.
- It never advises on illegal eviction and never produces a notice that omits the statutory ground text.

This boundary is both a legal risk control and a trust signal. It also differentiates the product from template shops that sell a PDF and disappear.

## 6. Open questions to verify before launch

1. Exact current Form 3A field list and legal-wording document (download and map every field).
2. Whether the "How to Rent" guide is still required alongside the Information Sheet after 1 May 2026, or fully replaced.
3. Which Section 8 grounds, if any, are exempt from the deposit-protection bar.
4. Deemed-service rules for each permitted service method.
5. The precise written-information schedule in SI 2026/324, if a paid written-statement product is added later.
6. ICO registration/fee status and the final data-retention schedule.

These are tracked in `research/legal-open-questions.md` and must be closed before accepting live payments.
