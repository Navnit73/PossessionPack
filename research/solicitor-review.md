# Solicitor review brief — PossessionPack rules engine

**Prepared:** 29 November 2026 · **Scope:** England, private-sector assured tenancies, Section 8 (Form 3A) and Section 13 (Form 4A) from 1 May 2026.
**What we need:** confirm or correct each assumption below. Each states what the software does, the evidence behind it, and the decision we need. Code references are for the developer.

The product prepares a completion sheet that the landlord copies onto the official form. It does not give advice or produce the prescribed form itself.

---

## A. Points where the evidence is clear (please confirm)

| # | What the engine does | Evidence |
|---|---|---|
| A1 | Notice periods: 4 months (1, 1A, 2, 4A, 6, 6B); 2 months (7, 9); 4 weeks (8, 10, 11); 2 weeks (12, 13, 15, 17); none (7A, 14). Longest applies; if 7A/14 is included, the date may be the service date. | GOV.UK *Form 3A: guidance for private landlords* (Apr 2026), "Notice periods and earliest court date". |
| A2 | The Q2.1 date is the day after the notice period ends, counting from service (e.g. 4 weeks from 3 Dec → 31 Dec; 2 months from 1 Jun → 1 Aug). | Same guidance, including its worked example. |
| A3 | Grounds 1–8 mandatory, 9–18 discretionary. | Same guidance. |
| A4 | Q4.2 text is reproduced verbatim from *Form 3A: Legal wording for possession grounds* (May 2026). | `src/lib/legal/ground-wording.ts`, generated from the GOV.UK PDF. |
| A5 | Ground 8 threshold: 3 months' rent (monthly) or 13 weeks' (weekly/fortnightly) at service and at the hearing; unpaid Universal Credit housing payments are disregarded. | Ground 8 legal wording. |
| A6 | Breathing Space: blocks a notice on Grounds 8, 10 or 11. | Form 3A landlord guidance, "Breathing space rules". |
| A7 | Form 4A start date: 2 months' notice; 52 weeks from the tenancy start (first increase); 52 weeks from the last increase, or 53 if 52 would fall more than 6 days before the anniversary of the Q4.4 date; must start on a period day. | Form 4A (05.26), Note A. |

## B. Points that need a decision

### B1. "Relevant date" for Grounds 1, 1A and 4A
**What the engine does:** treats the relevant date as the date at **question 2.1**. If the minimum notice period would give a Q2.1 date before the tenancy's first anniversary, it **moves the Q2.1 date to the anniversary** rather than refusing the notice. So a landlord can serve from month 8 with 4 months' notice. For Ground 4A it moves the date to the next 1 June if it falls outside 1 June–30 September, and blocks if that is beyond the 12-month life of the notice.

**Evidence:** Explanatory Notes to the RRA 2025 (relevant date = the date specified in the s.8 notice; Sch. 2 Pt 5 para 12); GOV.UK explanation for Grounds 1/1A ("the date that the tenant is asked to leave cannot be within the first 12 months"); Shelter Legal ("the date the notice expires must be more than 12 months after the start of the current tenancy"); Stephens Scown (notice "cannot be issued until month 8 of the tenancy to expire at month 12").

**Conservative choice made:** the Q2.1 date is set to the anniversary itself (1 Jan 2027 for a tenancy that began 1 Jan 2026). Under the statute's inclusive count ("both the day when the current tenancy began and the relevant date must be included"), this is more than one year.

**Decision needed:** confirm the date in Q2.1 is the relevant date, and that the anniversary date (rather than the day before or the day after) is the right target. Confirm the Ground 4A window applies to the Q2.1 date.

### B2. Service by post
**What the engine does:** if the landlord chooses post, it treats the notice as served **two business days after posting** (CPR 6.26 convention, no bank holidays) and tells the landlord to check the tracking and allow a full notice period from actual delivery.

**Evidence:** GOV.UK lists registered post as an acceptable method but sets no deemed-service rule. Shelter says s.8 prescribes no method. *London Borough of Waltham Forest v Great House (Buildings) Ltd* [2026] UKUT 218 (LC) cautions against assuming CPR 6.26 applies to statutory notices outside proceedings. The Interpretation Act 1978 s.7 / LPA 1925 s.196 may apply where the tenancy incorporates them.

**Decision needed:** is a 2-business-day margin adequate, or should it be longer? Should the pack recommend hand delivery more strongly?

### B3. Deposit protection
**What the engine does:**
- deposit unprotected, or prescribed information not given → **blocker** for every ground except 7A and 14; **warning** if only 7A/14 are used;
- deposit protected (including late) → pass, with a note that late protection lifts the bar but the tenant can still claim 1–3× the deposit;
- non-money deposits are mentioned in the note but not asked about.

**Evidence:** Housing Act 2004 s.215 as substituted by RRA 2025 s.26 (late compliance counts "whether or not within the period mentioned by section 213(3)"; exemption for 7A/14; s.215(6) non-money deposits); NRLA; Landlord Law Blog (Sept 2026), which notes no reported case yet on the new s.215.

**Decision needed:** confirm (a) the bar attaches to the making of the order, so protecting before the hearing is enough (we still tell landlords to fix it before serving); (b) the 7A/14 exemption covers the prescribed-information failure too; (c) whether to add a question about non-money deposits.

### B4. Grounds outside the product
Grounds 1B, 2ZA–2ZD, 4, 5–5H, 6A, 7B, 14A, 14ZA and 18 are not offered (social, agricultural, employment, supported housing, right to rent). **Decision needed:** confirm this is acceptable scope for a private-landlord product, or name any that should be added (Ground 7B is the most likely candidate).

---

## C. Not yet covered
- The Private Rented Sector Database bar on possession (when it commences).
- Wales, Scotland and Northern Ireland (refused by the product).
- Court fees and the current N5/N119 versions (the pack tells the landlord to check GOV.UK).

**Sign-off:** ______________________ (name, firm, SRA number) · Date: __________ · Points changed: __________
