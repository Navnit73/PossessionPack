# Legal open questions — must close before live payments

These are the items the rules engine and copy depend on. Track the answer, source, date, and owner.

| # | Question | Why it matters | Status |
|---|---|---|---|
| 1 | Exact current Form 3A field list, page count, and legal-wording document | The completion sheet must map every field; the legal text must be exact | **Closed 29 Nov 2026** — mapped from Form 3A (05.26); legal wording embedded verbatim in `src/lib/legal/ground-wording.ts` (OGL). Re-check when GOV.UK reissues. |
| 2 | Is the "How to Rent" guide still required after 1 May 2026, or fully replaced by the Information Sheet? | A missing document can block possession | Open — check GOV.UK guidance |
| 3 | Which Section 8 grounds, if any, are exempt from the deposit-protection bar? | A blanket blocker would be wrong for some grounds | **Closed 29 Nov 2026** — bar applies to all grounds except 7A and 14 (GOV.UK RRA guide; Shelter; s.215 as amended). Engine updated. Solicitor to confirm late-protection position. |
| 4 | Deemed-service rules for hand delivery, first-class post, and email | The "earliest court date" can be wrong by days | **Partly closed** — GOV.UK Form 3A guidance: agreed method, else in person / delivery to property / registered post; email only if agreed in writing. Engine adds 2 business days for post (CPR 6.26 convention). Solicitor to confirm. |
| 5 | Exact written-information schedule in SI 2026/324 | Only relevant if a paid written-statement product is added | Open — read SI |
| 6 | Whether a Section 8 notice can be served before the tenancy starts or during a fixed term | Edge case; currently we require an assured periodic tenancy | Open — legal review |
| 7 | ICO registration/fee status and data-retention schedule | Privacy compliance | Open — decide retention (orders 6 years, case data 12 months?) |
| 8 | Razorpay merchant eligibility for GBP payments from a UK entity | Checkout will fail if the account cannot process GBP | Open — confirm with Razorpay |
| 9 | Consumer Contracts Regulations 2013 — digital content cancellation waiver wording | Refund policy must be enforceable | Open — legal review |
| 10 | Professional indemnity insurance requirement | Risk management | Open — quote |

## Product behaviour until closed

- Show a "check before serving" warning on every generated pack.
- Do not claim the output is a valid notice or a substitute for legal advice.
- Deemed service: hand/email use the date entered; post adds 2 business days and the pack shows the arithmetic.
- Do not promise a court outcome.
- Refuse non-England addresses.
- Keep an audit log of every generated pack's rules version.

## Audit log — 29 November 2026

Checked against the May 2026 GOV.UK documents (Form 3A, Form 3A legal wording, Form 3A landlord guidance, Form 4A):

- Fixed: Ground 9 is discretionary (was mandatory). Ground 15 is deterioration of furniture (was "false statement"); Ground 17 (false statement) added.
- Fixed: deposit bar exempts Grounds 7A and 14 only.
- Added: Breathing Space blocker for Grounds 8/10/11; Universal Credit disregard for Ground 8; Ground 4A 1 June–30 September window; Ground 7 12-month limit; Ground 7A 14-day rule.
- Fixed: Form 4A start date now uses 52 weeks (not 12 months), the 53-week rule (Q4.4) and the rent-day rule (Note A4). The old engine could produce a start date that was not a rent day, which makes the notice invalid.
- Fixed: service method "first-class post" → "registered post" per GOV.UK guidance.
- Fixed: completion sheets now use the official question numbers (Form 3A 1.1–5.7; Form 4A 1.1–4.7).
- Follow-up (same day): "relevant date" for Grounds 1/1A/4A is the date at Form 3A question 2.1 (Explanatory Notes; GOV.UK; Shelter; Stephens Scown). The engine now lets landlords serve from month 8 and moves the 2.1 date to the first anniversary if needed, instead of blocking. Ground 4A dates are moved into 1 June–30 September. The re-letting restriction runs from service to 12 months after the 2.1 date.
- Postal service and late deposit protection: evidence gathered, notes added to the pack. The remaining decisions are set out in `research/solicitor-review.md` for sign-off.
