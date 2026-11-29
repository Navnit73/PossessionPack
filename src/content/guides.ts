export type GuideTable = { headers: string[]; rows: string[][] };

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: GuideTable;
  callout?: { title: string; body: string; tone?: "info" | "warn" | "danger" | "success" };
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  h1: string;
  category: "Section 8" | "Rent increases" | "Renters' Rights Act";
  published: string;
  updated: string;
  readTime: string;
  intro: string[];
  sections: GuideSection[];
  faqs: Array<{ question: string; answer: string }>;
  related: Array<{ href: string; label: string }>;
};

export const guides: Guide[] = [
  {
    slug: "how-to-serve-a-section-8-notice",
    title: "How to serve a Section 8 notice in England (2026)",
    description:
      "Who to serve, which methods are safe, what deemed service means, and the evidence to keep. A practical England-only guide for landlords serving Form 3A.",
    h1: "How to serve a Section 8 notice",
    category: "Section 8",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "9 min read",
    intro: [
      "A Section 8 notice is only useful if it reaches the right people and you can prove it. Since Section 21 was abolished in England on 1 May 2026, every private landlord possession claim starts with a Section 8 notice on Form 3A — and service is one of the most common reasons a claim runs into trouble.",
      "This guide covers who to serve, the methods that are normally safe, how deemed service works, and the evidence to keep. It is general information for England, not legal advice.",
    ],
    sections: [
      {
        heading: "Who must be served",
        paragraphs: [
          "Serve every tenant named on the tenancy agreement. If there are joint tenants, each one must receive the notice. Naming only one tenant, or using an informal name that does not match the agreement, gives the tenant an easy challenge.",
          "Use the full legal name on the agreement. If a tenant has changed their name, take advice before deciding how to describe them. If the tenant has died, the notice may need to be served on the person now entitled to the tenancy, which is a different process.",
        ],
        bullets: [
          "Every named tenant, at the property address.",
          "The full legal name, not a nickname or shortened form.",
          "The property address, including the postcode.",
          "Any agent or representative only if they are authorised to accept service.",
        ],
      },
      {
        heading: "The methods that are normally safe",
        paragraphs: [
          "Check the tenancy agreement first. Many agreements set out an agreed service method, such as post or hand delivery. If the agreement says email is acceptable, keep the clause and the email evidence. If it does not, email is riskier.",
          "GOV.UK guidance lists three methods where the agreement is silent: hand it to the tenant in person, deliver it to the property, or send it by registered post. Recorded or signed-for post gives you a tracking record, but a tenant can refuse delivery. Hand delivery with a witness avoids that problem but needs a clear record of the date, time and place.",
        ],
        table: {
          headers: ["Method", "Evidence to keep", "Watch out for"],
          rows: [
            ["Hand delivery to the tenant", "Photo of the notice, witness details, note of date/time", "Tenant refusing to take it; keep a witness"],
            ["Hand delivery to the property", "Photo of the notice at the address, witness details", "Proving the tenant received it, not just that it was posted"],
            ["First-class post", "Postal receipt, proof of posting, copy of the notice", "Deemed service may be later than the posting date"],
            ["Recorded / signed-for", "Tracking number, delivery confirmation", "Refused delivery; keep the tracking"],
            ["Email", "Sent email, delivery headers, copy of the notice", "Only safe if the tenancy allows it or the tenant agreed in writing"],
          ],
        },
        callout: {
          title: "The tenancy clause comes first",
          body: "Read the service clause before you choose a method. A method that is not permitted by the tenancy, or not agreed by the tenant, can be challenged even if the tenant actually received the notice.",
          tone: "warn",
        },
      },
      {
        heading: "What deemed service means",
        paragraphs: [
          "Deemed service is the date the law treats the notice as received, which can be later than the date you sent it. For post, the deemed date may be the second working day after posting, depending on the tenancy and the rules that apply. For hand delivery, it is usually the date of delivery. For email, it depends on the agreement and the evidence.",
          "Do not guess. Enter the date you actually served in the pack, then check the tenancy's service clause and the current deemed-service rules. If you are unsure, serve earlier than you think you need to and keep the evidence.",
        ],
      },
      {
        heading: "The evidence to keep",
        paragraphs: [
          "A certificate of service is a record you create, not conclusive proof. It helps the court see what happened, but it does not replace the underlying evidence. Keep the notice, the proof of service, and the evidence for each ground together.",
        ],
        bullets: [
          "A copy of the signed Form 3A and any covering letter.",
          "A photograph of the notice at the property, with the date visible if possible.",
          "A postal receipt, proof of posting, or tracking confirmation.",
          "The witness's name, address and contact details for hand delivery.",
          "The email and delivery headers if email service is allowed.",
          "A completed certificate of service, made on the day.",
        ],
      },
      {
        heading: "Step by step",
        paragraphs: [
          "The order matters. Gather the evidence before you serve, because the notice period starts from service and the court will expect the facts to be ready.",
        ],
        bullets: [
          "Confirm the tenancy is an assured tenancy in England and choose the correct ground.",
          "Check the deposit, EPC, gas safety record, EICR, licensing and Information Sheet.",
          "Complete the current Form 3A, including the full statutory wording for each ground.",
          "Serve every tenant using a permitted method.",
          "Complete the certificate of service and keep all evidence.",
          "Wait for the notice period to end before applying to court.",
          "Apply within 12 months of service; after that, the notice cannot be used.",
        ],
      },
      {
        heading: "Common service mistakes",
        paragraphs: [
          "Most service problems are avoidable. The most common are serving only one joint tenant, relying on a method the tenancy does not allow, losing the postal receipt, and assuming the date of posting is the date of service.",
          "Another common mistake is serving a notice that is already invalid for a different reason — the deposit was not protected, the ground does not apply, or the notice period is too short. Service is only one part of validity.",
        ],
      },
      {
        heading: "Joint tenants, absent tenants and vulnerable tenants",
        paragraphs: [
          "With joint tenants, serve each person separately. Putting one copy through the door addressed to all tenants is not the same as serving each tenant, and it is a common challenge. Keep a separate record for each name.",
          "If a tenant is abroad, in hospital, in prison or otherwise absent, service becomes fact-specific. Do not guess. Take advice on the correct method and keep every attempt documented. If the tenant is vulnerable, extra care is needed; the court will expect the process to be fair.",
        ],
      },
      {
        heading: "A realistic timeline",
        paragraphs: [
          "For a four-week Ground 8 notice, service on 1 March means the notice period ends on 29 March. You can apply to court after that date, but the court will list the case, and the tenant may defend. For a four-month Ground 1A notice, service on 1 March means the earliest court date is 1 July. Plan cash flow and communication around the longer period.",
          "The notice is valid for 12 months from service. If you do not issue proceedings in that window, you need a fresh notice and a fresh service date.",
        ],
      },
      {
        heading: "Pre-service checklist",
        bullets: [
          "The tenancy is assured and the property is in England.",
          "The ground is available and the facts are evidenced.",
          "The notice period is the longest of the grounds used.",
          "The current Form 3A is downloaded and the statutory wording is copied.",
          "Every tenant is named and will be served individually.",
          "The deposit, EPC, gas, EICR, licensing and Information Sheet are in order.",
          "A service method is chosen and the evidence plan is ready.",
          "A copy of everything is stored with the tenancy records.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I serve a Section 8 notice by email?",
        answer:
          "Only if the tenancy agreement allows email service or the tenant has agreed in writing. Keep the email, the delivery headers and a copy of the notice. If the agreement is silent, use hand delivery or post.",
      },
      {
        question: "Do I need to serve every joint tenant?",
        answer:
          "Yes. Serve every tenant named on the tenancy agreement. Serving one joint tenant is a common reason a notice is challenged.",
      },
      {
        question: "How long is a Section 8 notice valid?",
        answer:
          "You can use a Section 8 notice to apply to court for up to 12 months from the date you served it. If you miss that window, serve a fresh notice.",
      },
      {
        question: "What if the tenant refuses to take the notice?",
        answer:
          "Hand delivery to the property with a witness, or posting a copy through the letterbox and photographing it, is usually better than a confrontation. Keep a record of what happened. Take advice if the tenant is aggressive.",
      },
    ],
    related: [
      { href: "/section-8-notice/form-3a", label: "Form 3A completion guide" },
      { href: "/guides/section-8-validity-checklist", label: "Section 8 validity checklist" },
      { href: "/build/section-8", label: "Build a Section 8 pack" },
    ],
  },
  {
    slug: "section-8-rent-arrears-evidence",
    title: "Section 8 rent arrears evidence: Ground 8, 10 and 11",
    description:
      "How to prove rent arrears in a Section 8 claim: the Ground 8 threshold, the rent statement, the hearing risk, and the evidence a court expects.",
    h1: "Section 8 rent arrears evidence",
    category: "Section 8",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "8 min read",
    intro: [
      "Rent arrears are the most common reason landlords use Section 8. The legal test is not just \"the tenant owes money\". You need to show the rent, the payment frequency, the missed payments and the balance — and for Ground 8, you need to meet a specific threshold both when you serve the notice and at the hearing.",
      "This guide explains the evidence to prepare for Grounds 8, 10 and 11 in England. It is general information, not legal advice.",
    ],
    sections: [
      {
        heading: "Ground 8: the threshold",
        paragraphs: [
          "Ground 8 is a mandatory ground. If it is proved, the court must make a possession order. Since the Renters' Rights Act 2025, the threshold is at least three months' rent for a monthly tenancy, or 13 weeks' rent for a weekly or fortnightly tenancy. The arrears must be at that level when the notice is served and again at the hearing.",
          "That second point is critical. A tenant can pay enough before the hearing to drop below the threshold, and the mandatory ground can fail. Many landlords also plead Grounds 10 and 11 as discretionary fallback grounds.",
        ],
        table: {
          headers: ["Rent frequency", "Ground 8 threshold", "What to show"],
          rows: [
            ["Monthly", "3 × monthly rent", "Rent statement, tenancy agreement, bank statements"],
            ["Weekly", "13 × weekly rent", "Rent statement showing 13 weeks' arrears"],
            ["Fortnightly", "13 weeks' rent (6.5 × fortnightly rent)", "Rent statement converted to weekly equivalents"],
          ],
        },
      },
      {
        heading: "Build a rent statement the court can follow",
        paragraphs: [
          "A rent statement should show every rent due date, the amount due, the amount paid, the balance and any notes. It should reconcile to the tenancy agreement and the bank statements. Do not summarise in a way that hides part-payments or credits.",
          "If the rent changed during the tenancy, show the change and the date. If there were joint tenants, show payments from all sources. If the tenant paid through a third party or benefits, include that.",
        ],
        bullets: [
          "Rent due date and period covered.",
          "Amount due at the current rent.",
          "Amount received, with the date and source.",
          "Running balance.",
          "Notes for part-payments, credits, refunds or arrears arrangements.",
        ],
      },
      {
        heading: "The evidence to attach",
        paragraphs: [
          "The rent statement is the spine, but the court will want the underlying documents. Attach the tenancy agreement, the bank statements or ledger, and any correspondence about the arrears. If you use a letting agent, get the agent's ledger and a statement from the agent.",
        ],
        bullets: [
          "Signed tenancy agreement showing the rent and payment frequency.",
          "Rent statement or ledger from the start of the arrears period.",
          "Bank statements showing the payments received.",
          "Arrears letters, emails and the tenant's responses.",
          "Any payment plan or arrangement, and whether it was kept.",
          "A calculation of the arrears at the date of service and at the date of the hearing.",
        ],
      },
      {
        heading: "Worked example",
        paragraphs: [
          "Suppose the rent is £1,200 per calendar month, due on the 1st. The tenant pays nothing from 1 March 2026. By 1 May 2026, the tenant owes March, April and May: £3,600, exactly three months' rent. The Ground 8 threshold is met on 1 May.",
          "The notice can rely on Ground 8, with Grounds 10 and 11 as fallback. The notice period for all three is four weeks. The rent statement should show each month, the £1,200 due, £0 paid and the running balance. Keep it updated for the hearing.",
        ],
        callout: {
          title: "Do not serve at two months",
          body: "The old two-month rule is a common trap. Since 1 May 2026, Ground 8 requires three months' (or 13 weeks') arrears. Serving early on the old rule can invalidate the notice and waste months.",
          tone: "danger",
        },
      },
      {
        heading: "Grounds 10 and 11: the fallback",
        paragraphs: [
          "Ground 10 covers some rent unpaid at the date of service and at the hearing. Ground 11 covers persistent late payment, even if the tenant is not currently in arrears. Both are discretionary, so the judge weighs reasonableness.",
          "The evidence is similar: a clear rent statement and the correspondence. For Ground 11, a pattern of late payments over time is more persuasive than a single missed date. Show the dates, the reminders and the effect on the landlord.",
        ],
      },
      {
        heading: "What can go wrong at the hearing",
        paragraphs: [
          "The tenant may pay enough to drop below the Ground 8 threshold, dispute the rent statement, or argue that payments were made in cash and not recorded. The judge may prefer the tenant's bank records if yours are incomplete.",
          "Keep the statement current, reconcile every payment, and bring the original documents. If the arrears are close to the threshold, take advice before the hearing.",
        ],
      },
      {
        heading: "Reconciling payments and rent changes",
        paragraphs: [
          "If the rent changed during the arrears period, split the statement at the date of the change. Show the old rent, the new rent and the balance carried forward. A single blended figure is harder for a judge to follow and easier for the tenant to dispute.",
          "Include every credit: housing benefit, universal credit, a guarantor payment, a repair offset or a refund. If a payment was allocated to a different month, say so. The statement should reconcile to the bank statements, not just to your memory.",
        ],
      },
      {
        heading: "A template for the particulars",
        paragraphs: [
          "The particulars on Form 3A need to be specific but readable. A useful structure is: the rent, the payment frequency, the due date, the arrears figure at service, the period covered, and the evidence attached.",
          'For example: "The rent is £1,200 per calendar month, payable on the 1st. As at 1 May 2026 the tenant owes £3,600, being the instalments due on 1 March, 1 April and 1 May 2026, none of which has been paid. A rent statement is attached." That gives the court the figure, the dates and the source.',
        ],
      },
      {
        heading: "What to bring to the hearing",
        bullets: [
          "The signed tenancy agreement and any variation.",
          "The rent statement updated to the hearing date.",
          "Bank statements or the agent's ledger.",
          "The Section 8 notice and proof of service.",
          "The deposit protection certificate and prescribed information.",
          "The EPC, gas safety record and EICR, with proof they were given.",
          "Any correspondence about the arrears or a payment plan.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is Ground 8 still two months' arrears?",
        answer:
          "No. Since 1 May 2026, Ground 8 requires at least three months' rent (or 13 weeks for weekly/fortnightly tenancies), both at service and at the hearing. The old two-month rule is out of date.",
      },
      {
        question: "Can I use Ground 8 if the tenant pays some rent?",
        answer:
          "Yes, if the arrears still meet the threshold at service and at the hearing. Part-payments reduce the balance, so keep the statement current. Grounds 10 and 11 can be pleaded as fallback.",
      },
      {
        question: "What if the tenant pays in cash?",
        answer:
          "Record every cash payment with a receipt and a date. If your records are incomplete, the tenant's bank statements or receipts may be preferred. Reconcile everything before the hearing.",
      },
    ],
    related: [
      { href: "/section-8-notice/grounds", label: "Section 8 grounds and notice periods" },
      { href: "/guides/how-to-serve-a-section-8-notice", label: "How to serve the notice" },
      { href: "/build/section-8", label: "Build a Section 8 pack" },
    ],
  },
  {
    slug: "rent-increase-rules-2026",
    title: "Rent increase rules in England (2026): Form 4A explained",
    description:
      "The Section 13 process after the Renters' Rights Act: Form 4A, two months' notice, the 12-month rule, once-a-year increases and the tribunal challenge.",
    h1: "Rent increase rules in England",
    category: "Rent increases",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "8 min read",
    intro: [
      "Since 1 May 2026, a landlord in England who wants to increase the rent on an assured periodic tenancy must use the Section 13 process and Form 4A. The rules are stricter than many landlords expect: two months' notice, no increase in the first year, and no more than one increase in any 12-month period.",
      "This guide explains the process, the dates and the tenant's right to challenge. It is general information for England, not legal advice.",
    ],
    sections: [
      {
        heading: "The three date rules",
        paragraphs: [
          "Form 4A Note A sets three requirements for the start date: two months' notice, the 52-week rules, and a start at the beginning of a tenancy period (a rent day). Miss one and the notice is invalid.",
        ],
        table: {
          headers: ["Rule", "What it means", "How to check"],
          rows: [
            ["At least 2 months' notice", "Serve Form 4A at least two months before the new rent starts", "Service date + 2 months"],
            ["Not in the first 52 weeks", "The first increase cannot start until 52 weeks after the tenancy began", "Tenancy start + 52 weeks"],
            ["52 weeks between increases", "Each increase must start at least 52 weeks after the last (53 in some cases), on a rent day", "Last increase + 52 weeks, then the next rent day"],
          ],
        },
        callout: {
          title: "The latest date controls",
          body: "If the three dates are different, the new rent cannot start before the latest one. A common mistake is to serve two months before the anniversary but forget that the last increase was only eight months ago.",
          tone: "warn",
        },
      },
      {
        heading: "Form 4A is prescribed",
        paragraphs: [
          "Form 4A is the prescribed notice for a Section 13 rent increase in the private rented sector in England. It is not a free-text letter. The form asks for the current rent, the new rent and the date the new rent starts.",
          "Download the current version from GOV.UK. A stale or adapted form can be challenged. Keep a copy of the signed form and proof of service.",
        ],
      },
      {
        heading: "The tenant's right to challenge",
        paragraphs: [
          "The tenant can apply to the First-tier Tribunal to challenge the proposed rent if they believe it is above the open market rent. The tribunal can determine the rent. This is why evidence of comparable rents matters, especially for a large increase.",
          "If the tenant refers the rent to the tribunal before the start date, they do not pay the new rent until the tribunal decides, and they never pay more than you proposed. The decided rent applies from the date of the decision, not earlier. Take advice if the tenant disputes the rent or the property is unusual.",
        ],
      },
      {
        heading: "Worked example",
        paragraphs: [
          "A tenancy started on 1 August 2025 at £1,000 per month. The landlord last increased the rent on 1 August 2026 to £1,050. The landlord wants to increase again.",
          "52 weeks after the last increase is 31 July 2027, and the next rent day is 1 August 2027. If the landlord serves Form 4A on 1 June 2027, two months' notice also ends on 1 August 2027, so the new rent can start on 1 August 2027. Serving on 15 June 2027 would make the two-month date 15 August 2027; that is not a rent day, so the new rent could not start until 1 September 2027.",
        ],
      },
      {
        heading: "Common mistakes",
        bullets: [
          "Using an old Form 4 or a free-text letter instead of Form 4A.",
          "Serving two months' notice but forgetting the 12-month rule.",
          "Increasing the rent twice in 12 months, even by a small amount.",
          "Backdating the new rent to the date of the notice.",
          "Ignoring a tenant's tribunal challenge.",
          "Not keeping proof of service.",
        ],
      },
      {
        heading: "What to do if the tenant refuses to pay",
        paragraphs: [
          "A rent increase notice does not create an automatic debt if the tenant continues to pay the old amount. You may need to consider the rent arrears process and take advice. Do not change the locks, remove belongings or harass the tenant.",
          "Keep the notice, the proof of service and the rent records. If the tenant pays the old amount, the difference may become arrears, but the legal position depends on the facts.",
        ],
      },
      {
        heading: "What counts as an increase",
        paragraphs: [
          "An increase is not only a change to the headline rent. Adding a service charge, changing the payment frequency in a way that increases the amount, or removing an included service can be treated as an increase. If the total amount the tenant pays goes up, check the rules before you serve.",
          "A rent reduction is different. If you agree a lower rent, record it in writing. A later increase back to the previous level may still be subject to the 12-month rule.",
        ],
      },
      {
        heading: "Serving Form 4A and keeping evidence",
        paragraphs: [
          "Serve the form on every tenant. Keep a copy of the signed form, the date of service and the evidence. If you post it, keep the postal receipt and check deemed service. If you hand deliver it, keep a photo and a witness note.",
          "Complete a certificate of service on the day. It is a record, not conclusive proof, but it helps if the tenant later says they never received the notice.",
        ],
      },
      {
        heading: "A second worked example",
        paragraphs: [
          "A tenancy started on 15 September 2025. The landlord served Form 4A on 10 July 2026 proposing a new rent from 15 September 2026. The two-month notice period ends on 10 September 2026, and the 12-month rule ends on 15 September 2026. The earliest lawful start date is 15 September 2026, not 10 September.",
          "If the landlord had served on 20 July 2026, the two-month date would be 20 September 2026, so the new rent could not start until 20 September 2026. The later of the two dates always controls.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I increase rent in the first year of a tenancy?",
        answer:
          "No. The first Section 13 increase cannot start until 52 weeks after the tenancy began, and it must start on a rent day.",
      },
      {
        question: "How much notice do I need to give?",
        answer:
          "At least two months. The notice period runs from service, not from the date on the form. Check deemed service if you post it.",
      },
      {
        question: "Can I increase rent more than once a year?",
        answer:
          "No. Each increase must start at least 52 weeks after the previous one (53 in some cases, see Note A3 on Form 4A), and on a rent day. If there has been no increase, the 52 weeks run from the start of the tenancy.",
      },
      {
        question: "Can the tenant challenge the increase?",
        answer:
          "Yes. The tenant can apply to the First-tier Tribunal if they believe the proposed rent is above the open market rent. Keep evidence of comparable rents.",
      },
    ],
    related: [
      { href: "/rent-increase-notice/form-4a", label: "Form 4A completion guide" },
      { href: "/rent-increase-notice", label: "Rent increase overview" },
      { href: "/build/rent-increase", label: "Build a Form 4A pack" },
    ],
  },
  {
    slug: "renters-rights-act-landlord-checklist",
    title: "Renters' Rights Act landlord checklist (England, 2026)",
    description:
      "A practical checklist for the Renters' Rights Act 2025: tenancy changes, the Information Sheet, written terms, rent increases, possession and penalties.",
    h1: "Renters' Rights Act landlord checklist",
    category: "Renters' Rights Act",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "10 min read",
    intro: [
      "The Renters' Rights Act 2025 changed the private rented sector in England from 1 May 2026. Section 21 is gone, tenancies are periodic, the Section 8 grounds were rewritten, and landlords have new information and notice duties.",
      "This checklist is a practical starting point. It is general information, not legal advice. Check GOV.UK for the current rules and take advice for your circumstances.",
    ],
    sections: [
      {
        heading: "1. Tenancy status",
        bullets: [
          "Existing assured shorthold tenancies became assured periodic tenancies.",
          "New tenancies are assured periodic tenancies; there is no fixed end date.",
          "If you have a written agreement, you do not need to replace it, but you must give the Information Sheet.",
          "If the tenancy was entirely verbal, give the written information required by SI 2026/324.",
        ],
      },
      {
        heading: "2. The Information Sheet",
        paragraphs: [
          "Most landlords had to give the Renters' Rights Act Information Sheet 2026 to existing tenants by 31 May 2026. For new tenancies, give it at the start. Give it to every tenant named on the agreement, by printed copy or PDF attachment.",
          "Keep proof of when and how you gave it. A missing Information Sheet can lead to a fine and can undermine your compliance record.",
        ],
      },
      {
        heading: "3. Written statement of terms",
        paragraphs: [
          "For tenancies created on or after 1 May 2026, give the tenant the prescribed written information about the key terms before the tenancy is agreed. The requirements are in SI 2026/324.",
          "A written tenancy agreement can include the information, but it must contain the prescribed content. Check the schedule before you rely on an old template.",
        ],
      },
      {
        heading: "4. Rent increases",
        bullets: [
          "Use Form 4A and the Section 13 process.",
          "Give at least two months' notice.",
          "Do not increase the rent in the first 12 months.",
          "Leave at least 52 weeks between increases, and start the new rent on a rent day.",
          "The tenant can challenge the increase at the First-tier Tribunal.",
        ],
      },
      {
        heading: "5. Possession",
        paragraphs: [
          "Section 21 is abolished. Every private landlord possession claim needs a Section 8 ground, Form 3A, the correct notice period and evidence. The most common grounds are rent arrears (8, 10, 11), sale (1A), moving in (1), breach (12) and antisocial behaviour (14).",
          "Check the deposit, EPC, gas safety record, EICR, licensing and Information Sheet before serving. A missing document can block or undermine the claim.",
        ],
        callout: {
          title: "Do not use an old Section 21 or Form 3",
          body: "Section 21 notices are obsolete in England. Form 3 is now for social landlords. Private landlords must use Form 3A for Section 8 notices served on or after 1 May 2026.",
          tone: "danger",
        },
      },
      {
        heading: "6. Pets, benefits and advertising",
        bullets: [
          "A tenant can ask to keep a pet; you can only refuse for a valid reason.",
          "Do not discriminate against tenants who receive benefits or have children.",
          "Publish an asking price; do not encourage or accept bids above it.",
          "Do not accept rent before the tenancy agreement is signed.",
        ],
      },
      {
        heading: "7. Enforcement and penalties",
        paragraphs: [
          "Local authorities have new powers to investigate and fine landlords. Civil penalties can reach £7,000 for some breaches and up to £40,000 for serious cases. Rent repayment orders can cover up to two years' rent.",
          "Keep records, respond to council enquiries, and fix compliance gaps before they become a possession problem.",
        ],
      },
      {
        heading: "The implementation timeline",
        paragraphs: [
          "The main tenancy reforms came into force on 1 May 2026. The Information Sheet deadline for existing tenants was 31 May 2026. The new possession grounds and Forms 3A and 4A apply to notices served on or after 1 May 2026. The private rented sector database and the ombudsman are being introduced on the government's roadmap; check GOV.UK for the current dates before you rely on them.",
          "Because the changes are phased, a template or guide from 2024 or early 2025 may be out of date. Check the date on every source you use.",
        ],
      },
      {
        heading: "The database and ombudsman",
        paragraphs: [
          "The Act provides for a private rented sector database and a landlord ombudsman. The database is intended to bring together key information for landlords, tenants and councils. Registration and ongoing accuracy will become part of the compliance picture.",
          "Do not assume the database is live until GOV.UK says so. When it opens, register early and keep the record up to date. A mismatch between the database and the tenancy records can create problems later.",
        ],
      },
      {
        heading: "What to do this week",
        bullets: [
          "Check every active tenancy has received the Information Sheet and keep proof.",
          "Check the deposit protection and prescribed information for every tenancy.",
          "Check EPC, gas safety record and EICR dates and copies.",
          "Check whether the property needs a licence.",
          "Review the rent increase dates for every tenancy.",
          "Replace any Section 21 or old Form 3 templates.",
          "Save the current Form 3A and Form 4A from GOV.UK.",
          "Brief anyone who helps manage the property on the new process.",
        ],
      },
      {
        heading: "8. The practical checklist",
        bullets: [
          "Information Sheet given to every tenant and proof kept.",
          "Written statement / prescribed information given for new tenancies.",
          "Deposit protected and prescribed information served within 30 days.",
          "EPC, gas safety record and EICR given and current.",
          "Property licence in place if required.",
          "Rent increase dates checked against the 12-month rules.",
          "Section 8 ground identified and evidence gathered before service.",
          "Form 3A current version downloaded from GOV.UK.",
          "Every tenant served and proof of service kept.",
          "Court application within 12 months of service.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does the Renters' Rights Act apply in Wales and Scotland?",
        answer: "No. The Act applies in England. Wales and Scotland have separate tenancy law, notices and processes.",
      },
      {
        question: "Do I need a new tenancy agreement?",
        answer:
          "If you already have a written agreement, you do not need to replace it solely because of the Act, but you must give the Information Sheet. New tenancies need the prescribed written information.",
      },
      {
        question: "Can I still use a Section 21 notice?",
        answer: "No. Section 21 was abolished in England on 1 May 2026. Use Section 8 with a valid ground.",
      },
    ],
    related: [
      { href: "/renters-rights-act-information-sheet", label: "Information Sheet 2026 guide" },
      { href: "/written-statement-of-terms", label: "Written statement of terms" },
      { href: "/section-8-notice", label: "Section 8 notice guide" },
    ],
  },
  {
    slug: "form-3a-common-mistakes",
    title: "Form 3A mistakes that invalidate a Section 8 notice",
    description:
      "The common Form 3A errors: stale forms, wrong grounds, missing statutory wording, wrong notice periods and weak particulars.",
    h1: "Form 3A mistakes to avoid",
    category: "Section 8",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "6 min read",
    intro: [
      "Form 3A is the prescribed Section 8 notice for private landlords in England from 1 May 2026. The form is not a blank letter: it requires specific grounds, statutory wording, facts and dates. These are the mistakes that most often cause a notice to be challenged.",
    ],
    sections: [
      {
        heading: "1. Using an old form",
        paragraphs: [
          "Form 3 is now for social landlords. Old versions of Form 3A, or templates copied from 2024, may not reflect the rewritten grounds or the new notice periods. Always download the current form from GOV.UK.",
        ],
      },
      {
        heading: "2. Missing or paraphrased statutory wording",
        paragraphs: [
          "The form requires the full legal text of each ground. A summary or a paraphrase is not enough. Copy the wording from the official legal-wording document linked on GOV.UK, then add your facts.",
        ],
      },
      {
        heading: "3. Wrong notice period",
        paragraphs: [
          "If you use more than one ground, the longest notice period applies. Grounds 1 and 1A need four months; Ground 8 needs four weeks; Ground 12 needs two weeks. Give the shorter period and the notice can fail.",
        ],
      },
      {
        heading: "4. Ground 8 at two months",
        paragraphs: [
          "The threshold is three months' rent (or 13 weeks for weekly/fortnightly tenancies), at service and at the hearing. Serving at two months is premature and invalid.",
        ],
      },
      {
        heading: "5. Vague particulars",
        paragraphs: [
          "State the rent, the payment frequency, the missed dates and the amount owed. For breach or antisocial behaviour, give dates, incidents and evidence. \"The tenant owes rent\" is not enough.",
        ],
      },
      {
        heading: "6. Wrong or incomplete tenant names",
        paragraphs: [
          "Name every tenant exactly as they appear on the tenancy agreement. Serving one joint tenant, or using a nickname, is a common challenge.",
        ],
      },
      {
        heading: "7. No proof of service",
        paragraphs: [
          "A notice that cannot be proved to have been served may not count. Decide the service method before you serve, keep the evidence, and complete a certificate of service.",
        ],
      },
      {
        heading: "A worked bad example",
        paragraphs: [
          "A landlord downloads a 2024 template, cites Ground 8 at two months' arrears, gives four weeks' notice and serves only one of two joint tenants. The tenant pays enough to drop below three months before the hearing, and the other tenant says they never received the notice. The claim fails on the ground, the threshold and service.",
          "Each mistake was avoidable. The current form, the three-month threshold, service on both tenants and a rent statement would have given the claim a much better chance.",
        ],
      },
      {
        heading: "How to fix a defective notice",
        paragraphs: [
          "If the notice has not been served, correct it before service. If it has been served and you have not issued proceedings, serve a fresh, corrected notice and start the clock again. If proceedings are already underway, take advice immediately; the court may allow an amendment or may require a new notice.",
        ],
      },
      {
        heading: "A pre-service check",
        bullets: [
          "Is the form the current Form 3A for private landlords in England?",
          "Does every ground have the full statutory wording, not a summary?",
          "Is the notice period the longest of the grounds used?",
          "Are all tenants named exactly as on the agreement?",
          "Do the particulars give dates, amounts and evidence?",
          "Is the earliest court date calculated from the service date?",
          "Is the deposit protected and the prescribed information given?",
          "Are the EPC, gas safety record and EICR in order?",
          "Is there proof of service for every tenant?",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I edit Form 3A?",
        answer:
          "You should complete the current prescribed form. Do not remove required fields or rewrite the statutory wording. If you are unsure, take advice.",
      },
      {
        question: "What happens if the notice is invalid?",
        answer:
          "The claim can be struck out or delayed, and you may have to serve a fresh notice and start the clock again. You may also lose court fees and months of rent.",
      },
    ],
    related: [
      { href: "/section-8-notice/form-3a", label: "Form 3A guide" },
      { href: "/guides/section-8-validity-checklist", label: "Validity checklist" },
      { href: "/build/section-8", label: "Build a Section 8 pack" },
    ],
  },
  {
    slug: "section-8-validity-checklist",
    title: "Section 8 notice validity checklist (England, 2026)",
    description:
      "A 12-point checklist for Section 8 notice validity: form, grounds, notice period, deposit, EPC, gas, EICR, licensing, information sheet and service.",
    h1: "Section 8 notice validity checklist",
    category: "Section 8",
    published: "2026-11-29",
    updated: "2026-11-29",
    readTime: "7 min read",
    intro: [
      "A Section 8 notice can be technically served and still be invalid. Validity is a set of separate checks: the form, the ground, the notice period, the tenancy's compliance history, and service. Use this checklist before you serve.",
    ],
    sections: [
      {
        heading: "The 12-point checklist",
        bullets: [
          "England: the property is in England and the tenancy is an assured tenancy.",
          "Form: you are using the current Form 3A, not Form 3 or an old version.",
          "Ground: at least one ground applies on the facts.",
          "First year: for Grounds 1 and 1A, the date at question 2.1 is on or after the tenancy's first anniversary.",
          "Notice period: you are giving the longest period of the grounds used.",
          "Tenant names: every tenant is named exactly as on the agreement.",
          "Particulars: the facts, dates and amounts are specific.",
          "Deposit: protected, prescribed information given, or the exception applies.",
          "Certificates: EPC, gas safety record and EICR given and current.",
          "Licensing: the property is licensed if required.",
          "Information Sheet: given by 31 May 2026 or at the start of the new tenancy.",
          "Service: every tenant served, method allowed, evidence kept.",
        ],
      },
      {
        heading: "Why the deposit check matters",
        paragraphs: [
          "If a tenancy deposit was taken, it must be protected in a government-approved scheme and the prescribed information given. Since 1 May 2026, until that is done (or the deposit is returned), the court cannot make a possession order on any ground except 7A and 14. Check the deposit before you spend time on the notice.",
        ],
      },
      {
        heading: "Why the certificates matter",
        paragraphs: [
          "A missing EPC, gas safety record or EICR can undermine a possession claim and may lead to separate penalties. Keep copies and proof that they were given to the tenant.",
        ],
      },
      {
        heading: "Why service matters",
        paragraphs: [
          "The notice period runs from service, not from the date on the form. If you cannot prove service, the court may not accept that the notice was given. Use a permitted method and keep the evidence.",
        ],
      },
      {
        heading: "What this checklist cannot do",
        paragraphs: [
          "This is a practical checklist, not a legal opinion. It does not review your documents or predict a court's decision. If a check fails, fix it or take advice before serving.",
        ],
      },
      {
        heading: "The pre-service audit",
        paragraphs: [
          "Run the audit in order. First, confirm the tenancy type and the ground. Second, check the notice period against every ground selected. Third, check the tenant names and the property address. Fourth, check the compliance documents and the deposit. Fifth, plan service and evidence.",
          "If a check fails, do not serve and hope. Fix it, or take advice. A short delay before service is usually cheaper than a failed claim after service.",
        ],
      },
      {
        heading: "What to keep with the notice",
        bullets: [
          "A copy of the signed notice and the statutory wording used.",
          "The tenancy agreement and any variation.",
          "The deposit certificate and prescribed information.",
          "The EPC, gas safety record and EICR.",
          "The Information Sheet and proof of service.",
          "The rent statement and arrears calculation.",
          "The evidence for each ground.",
          "The certificate of service and postal or delivery evidence.",
        ],
      },
      {
        heading: "A worked validity example",
        paragraphs: [
          "A landlord serves Form 3A on 29 November 2026 using Ground 8 only, with four weeks' notice. The rent is £1,200 per month and the tenant owes £3,600 on the date of service. The deposit is protected and the prescribed information was given. The EPC, gas safety record and EICR were given, and the Information Sheet was served in May 2026.",
          "On those facts, the notice period is four weeks, the earliest court date is 27 December 2026, and the main warning is that the arrears must still be at three months at the hearing. If the tenant pays £100 before the hearing, the balance may drop below the threshold and Ground 8 may fail. That is why Grounds 10 and 11 are often pleaded as fallback.",
        ],
      },
      {
        heading: "If a check fails",
        bullets: [
          "Do not serve and hope. Fix the blocker first, or take advice.",
          "If the deposit is unprotected, protect it and serve the prescribed information before serving the notice.",
          "If a certificate is missing, obtain it and give a copy to the tenant.",
          "If the ground is not available, choose a different ground or wait until it is.",
          "If the notice period is wrong, recalculate from the longest ground and serve a fresh notice.",
          "If service is weak, use a permitted method with better evidence.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is a Section 8 notice invalid if the deposit is not protected?",
        answer:
          "Since 1 May 2026 the court cannot make a possession order on any ground except the antisocial behaviour grounds (7A and 14) while the deposit is unprotected or the prescribed information has not been given. Protect it, or return it, before serving, and take advice if it was never protected.",
      },
      {
        question: "Do I need to give the Information Sheet before serving Section 8?",
        answer:
          "Most landlords had to give the Information Sheet 2026 to existing tenants by 31 May 2026. For new tenancies, give it at the start. Keep proof.",
      },
    ],
    related: [
      { href: "/section-8-notice/validity", label: "Free validity checker" },
      { href: "/guides/how-to-serve-a-section-8-notice", label: "How to serve" },
      { href: "/build/section-8", label: "Build a Section 8 pack" },
    ],
  },
];

export const guideBySlug = new Map(guides.map((guide) => [guide.slug, guide]));

export function guideWordCount(guide: Guide): number {
  const text = [
    ...guide.intro,
    ...guide.sections.flatMap((section) => [
      section.heading,
      ...(section.paragraphs ?? []),
      ...(section.bullets ?? []),
      ...(section.table?.rows.flat() ?? []),
    ]),
  ].join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}
