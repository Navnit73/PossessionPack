# Legal open questions — must close before live payments

These are the items the rules engine and copy depend on. Track the answer, source, date, and owner.

| # | Question | Why it matters | Status |
|---|---|---|---|
| 1 | Exact current Form 3A field list, page count, and legal-wording document | The completion sheet must map every field; the legal text must be exact | Open — download and map |
| 2 | Is the "How to Rent" guide still required after 1 May 2026, or fully replaced by the Information Sheet? | A missing document can block possession | Open — check GOV.UK guidance |
| 3 | Which Section 8 grounds, if any, are exempt from the deposit-protection bar? | A blanket blocker would be wrong for some grounds | Open — check Housing Act 1988 s.215 / RRA amendments |
| 4 | Deemed-service rules for hand delivery, first-class post, and email | The "earliest court date" can be wrong by days | Open — check tenancy service clause + CPR 6.26 / case law |
| 5 | Exact written-information schedule in SI 2026/324 | Only relevant if a paid written-statement product is added | Open — read SI |
| 6 | Whether a Section 8 notice can be served before the tenancy starts or during a fixed term | Edge case; currently we require an assured periodic tenancy | Open — legal review |
| 7 | ICO registration/fee status and data-retention schedule | Privacy compliance | Open — decide retention (orders 6 years, case data 12 months?) |
| 8 | Razorpay merchant eligibility for GBP payments from a UK entity | Checkout will fail if the account cannot process GBP | Open — confirm with Razorpay |
| 9 | Consumer Contracts Regulations 2013 — digital content cancellation waiver wording | Refund policy must be enforceable | Open — legal review |
| 10 | Professional indemnity insurance requirement | Risk management | Open — quote |

## Product behaviour until closed

- Show a "check before serving" warning on every generated pack.
- Do not claim the output is a valid notice or a substitute for legal advice.
- Do not auto-calculate deemed service; ask for the date served and show the arithmetic.
- Do not promise a court outcome.
- Refuse non-England addresses.
- Keep an audit log of every generated pack's rules version.
