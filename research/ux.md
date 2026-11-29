# UX and conversion design

**Product:** PossessionPack — England-only Section 8 and Form 4A preparation packs.
**Principle:** a stressed landlord should be able to get from "my tenant owes rent" to "my pack is downloaded" in under 10 minutes, on a phone, without legal jargon.

## 1. Personas

### Persona A — "Urgent arrears landlord" (primary)
- 35–60, self-managing, 1–3 properties.
- Tenant 3+ months in arrears; has tried chasing; worried about doing it wrong.
- Searches `section 8 notice rent arrears` or `how to serve section 8 notice` on a phone.
- Wants: a correct notice, quickly, without a £300 solicitor bill.
- Fears: paying for something invalid; the tenant getting away with it; court rejection.

### Persona B — "Planned sale / move-in landlord"
- 45–65, 1–5 properties, financially comfortable.
- Wants the property back to sell or for family.
- Searches `section 8 ground 1a`, `section 8 notice to sell property`.
- Wants: confirmation the ground is available, the 4-month date, the re-letting restriction.
- Less price-sensitive; more worried about timing.

### Persona C — "Rent-increase landlord"
- 30–65, 1–10 properties, managing costs.
- Searches `form 4a rent increase`, `section 13 notice`.
- Wants: the 2-month date, the 12-month rule, a compliant notice the tenant cannot ignore.
- Price-sensitive but will pay £29 to avoid a tribunal challenge.

### Persona D — "Small letting agent"
- 1–10 staff, handles possession for clients.
- Wants: repeatable packs, white-label, audit trail, no invalid notices.
- Later segment; requires a different sales motion.

## 2. Jobs to be done

1. "Help me work out whether I can use Section 8 at all."
2. "Tell me which ground and how much notice."
3. "Give me the exact facts and dates I need to put on Form 3A."
4. "Help me prove I served it."
5. "Don't let me waste £300 on a solicitor for a standard notice."
6. "Don't let me serve an invalid notice and lose months."

## 3. The journey

```
Google search (compact page)
        ↓
Free validity checker (2 min, no signup)
        ↓  result: "You have 2 blockers" / "You look ready"
        ↓  CTA: "Build my Section 8 pack — £39"
Guided wizard (4 steps, autosave in memory)
        ↓
Summary + price + "what's included"
        ↓
Checkout (email + card / Razorpay)
        ↓
Instant download page (ZIP + individual PDFs)
        ↓
Optional: email receipt + 7-day re-download link
```

### Why the free checker first
- It answers the real question ("can I even do this?") before asking for money.
- It demonstrates the validity engine, which is the differentiator.
- It captures intent and email without a paywall.
- It creates a natural upsell: "You're ready — build the pack."

### Why no account
- A landlord with one eviction will not create a password.
- Guest checkout with a secure order token is faster and reduces drop-off.
- Orders can be looked up by email + order reference.
- An account/dashboard can be added later for agents.

## 4. Wizard design

### Step 1 — Property and tenancy
- Property address (with postcode lookup later).
- Tenant names (repeatable).
- Tenancy start date.
- Rent amount and frequency (monthly / weekly / fortnightly).
- Deposit taken? Protected? Prescribed information given?
- England confirmation.

### Step 2 — Grounds
- Card selector with plain-English names and badges: Mandatory / Discretionary, notice period.
- Only show grounds the user can plausibly use; disable Grounds 1/1A if tenancy < 12 months.
- For Ground 8: show the arrears threshold and a live calculation.
- Multi-select; show the longest notice period immediately.
- Warning when mixing Grounds 1/1A/4A with other grounds.

### Step 3 — Facts and evidence
- Ground-specific text areas with prompts and examples.
- Rent arrears schedule (date, amount due, amount paid, balance).
- Evidence checklist per ground.
- Service method and date.
- Compliance checklist (deposit, EPC, gas, EICR, licensing, information sheet, written statement).

### Step 4 — Review and pay
- Summary card: parties, property, grounds, notice period, earliest court date, blockers.
- "What you'll get" list.
- Price and secure payment.
- Consent to immediate download / waiver of 14-day cancellation right.

### Interaction rules
- Progress indicator with 4 steps.
- Save draft to `sessionStorage` so a refresh does not lose data.
- Inline validation; no modal errors.
- "Why we ask" help text on sensitive fields.
- Never hide the price; show it in the header and at each CTA.
- On mobile, one column, sticky bottom CTA on review.

## 5. Free checker design

- 10–12 yes/no questions, one per screen or a single scrollable card.
- Immediate result: score, blockers, warnings, "what to fix".
- Clear distinction between **blocker** (may invalidate) and **warning** (check before serving).
- CTA: "Fix these in the pack" + "Email me the checklist".
- No signup required to see the result; email optional for the PDF checklist.
- Shareable result? No — privacy risk. Do not put case data in the URL.

## 6. Trust design

- "England only" badge.
- "Updated 29 November 2026" and link to sources.
- "Not legal advice" disclaimer visible, not buried.
- "We do not generate the prescribed form; we prepare the completion sheet and evidence pack" — honest positioning.
- Secure payment badges (Razorpay, PCI DSS processed by Razorpay; do not claim PCI compliance ourselves).
- Refund policy visible before checkout.
- No fake testimonials, no "10,000 landlords" claims, no countdown timers.
- Show the actual product contents (PDF list) before payment.

## 7. Accessibility

- WCAG 2.2 AA target.
- Semantic landmarks, skip link, focus-visible styles.
- Labels tied to inputs; errors announced with `aria-live`.
- Colour contrast ≥ 4.5:1 for body text.
- No colour-only status indicators; pair with text/icon.
- Keyboard-operable wizard and accordions.
- Reduced-motion support.
- Plain English: short sentences, active voice, explain legal terms.

## 8. Copy principles

- Lead with the outcome: "A correct Section 8 pack, without the £300 solicitor bill."
- Be specific: "Form 3A completion sheet, validity check, certificate of service."
- Be honest: "We prepare the pack; you transfer the final notice onto the official Form 3A."
- Name the risk: "An invalid notice can cost months and thousands in lost rent."
- No fear-mongering, no fake urgency.
- Use "you" and "your tenant", not "the landlord shall".

## 9. Conversion instrumentation

- Checker start → completion rate.
- Checker completion → wizard start.
- Wizard step drop-off.
- Wizard complete → checkout start.
- Checkout start → paid.
- Paid → download.
- Refund rate and support contacts.

No third-party analytics at launch (privacy-first). Use server-side order counts and optional first-party event logging in MongoDB.
