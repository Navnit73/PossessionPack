import Link from "next/link";
import {
  IconAlert,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconDownload,
  IconFile,
  IconLock,
  IconScale,
  IconShield,
} from "@/components/icons";
import { ButtonLink, Card, Pill, SectionHeading } from "@/components/ui";
import { CtaBand, PriceCard } from "@/components/marketing";
import { Faq } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { faqSchema, serviceSchema } from "@/lib/seo";
import { products } from "@/lib/products";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Section 8 notice pack for England landlords | PossessionPack",
  description: "Build a Section 8 or Form 4A preparation pack in minutes. Validity checks, notice-period calculations, completion sheets and proof of service. England only. From £29.",
  path: "/",
});

const homeFaqs = [
  {
    question: "Is this legal advice?",
    answer:
      "No. PossessionPack is a document preparation service. We check your answers, calculate dates and prepare the pack, but we are not a law firm and we do not provide legal advice. For contested or unusual cases, use a housing solicitor.",
  },
  {
    question: "Do I still need the official Form 3A?",
    answer:
      "Yes. The pack prepares the facts, dates and particulars you need, and shows you where each block goes. You transfer the final wording onto the current prescribed Form 3A from GOV.UK before serving. We do not replace the official form.",
  },
  {
    question: "Does this work in Scotland or Wales?",
    answer:
      "No. The product is England only. Wales and Scotland have separate tenancy law, notices and processes.",
  },
  {
    question: "What happens after I pay?",
    answer:
      "You get an instant download page with a ZIP and individual PDFs. The link stays valid for 30 days. There is no subscription.",
  },
  {
    question: "What if my notice has a problem?",
    answer:
      "The validity check flags blockers and warnings before you pay. If a blocker applies, fix it first or take advice. The pack does not guarantee that a court will accept the notice.",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={[serviceSchema({
        name: "Section 8 Notice Pack",
        description: products.section8.description,
        path: "/section-8-notice",
        price: products.section8.price,
      }), faqSchema(homeFaqs)]} />

      <section className="noise relative overflow-hidden">
        <div className="container-page py-12 sm:py-20 lg:py-24">
          <div className="hero-grid">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="dark">England only</Pill>
                <Pill tone="amber">Updated 29 November 2026</Pill>
              </div>
              <p className="eyebrow mt-6">Renters&apos; Rights Act 2026</p>
              <h1 className="display mt-3 text-balance text-[clamp(2.5rem,6vw,4.6rem)] text-forest">
                A valid Section 8 notice, without the £300 bill.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink/75 sm:text-lg">
                Section 21 is gone. Form 3A is new. One wrong date can cost you months. Our guided pack checks the
                blockers, calculates the notice period and gives you a field-by-field completion sheet, a certificate
                of service and an evidence checklist.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/section-8-notice/validity" variant="accent" className="text-base">
                  Check your notice free
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/build/section-8" variant="primary" className="text-base">
                  Build my pack — £39
                </ButtonLink>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <IconClock className="h-4 w-4 text-forest" /> 2-minute check
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconLock className="h-4 w-4 text-forest" /> Secure Dodo Payments checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <IconDownload className="h-4 w-4 text-forest" /> Instant PDF download
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[420px]">
              <Card className="overflow-hidden p-0">
                <div className="flex items-center justify-between gap-3 bg-forest px-5 py-4 text-white">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">Section 8 pack</p>
                    <p className="display mt-1 text-xl">Case readiness</p>
                  </div>
                  <div className="grid h-14 w-14 place-items-center rounded-full border-4 border-lime/30 text-sm font-extrabold text-lime">
                    86
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  {[
                    { label: "Form 3A field map", ok: true },
                    { label: "Longest notice period: 4 weeks", ok: true },
                    { label: "Ground 8 threshold met", ok: true },
                    { label: "Deposit protected + PI", ok: true },
                    { label: "EPC, gas and EICR recorded", ok: true },
                    { label: "Certificate of service", ok: true },
                    { label: "Ground 8 at the hearing", warn: true },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-ink/85">
                        {item.ok ? (
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#edf8ef] text-success">
                            <IconCheck className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#fff7e2] text-[#8a5b00]">
                            <IconAlert className="h-3.5 w-3.5" />
                          </span>
                        )}
                        {item.label}
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider ${item.warn ? "text-[#8a5b00]" : "text-success"}`}>
                        {item.warn ? "Check" : "OK"}
                      </span>
                    </div>
                  ))}
                  <div className="rule my-2" />
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Instant download</p>
                      <p className="display text-2xl text-forest">£39</p>
                    </div>
                    <Pill tone="green">One-off</Pill>
                  </div>
                </div>
              </Card>
              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-muted">
                <IconShield className="h-4 w-4 text-forest" />
                Not a law firm. Not legal advice. England only.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper-deep">
        <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
          {[
            ["2.3m", "private landlords in the UK"],
            ["4 months", "longest common notice period"],
            ["12 checks", "before you serve"],
            ["£39", "vs £300+ for a solicitor letter"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="display text-2xl text-forest sm:text-3xl">{value}</p>
              <p className="mt-1 text-xs font-semibold leading-snug text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <SectionHeading
          eyebrow="What changed"
          title="The old Section 8 advice is now dangerous."
          intro="Since 1 May 2026, every private landlord possession claim in England runs through the new Section 8 process. Three changes catch people out."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: <IconScale className="h-5 w-5" />,
              title: "Section 21 is abolished",
              body: "There is no no-fault notice. You need a legal ground, evidence and the correct notice period before you can apply to court.",
            },
            {
              icon: <IconFile className="h-5 w-5" />,
              title: "Form 3A is prescribed",
              body: "Form 3 is now for social landlords. Private landlords must use Form 3A, with the full statutory wording for every ground relied on.",
            },
            {
              icon: <IconAlert className="h-5 w-5" />,
              title: "Ground 8 is three months",
              body: "The old two-month arrears rule is gone. Ground 8 needs three months' rent (or 13 weeks) at service and again at the hearing.",
            },
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-paper-deep text-forest">{item.icon}</span>
              <h3 className="display mt-4 text-2xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-paper-deep">
        <div className="container-page py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="The product"
                title="A pack that checks the case, not just the form."
                intro="Most templates give you a blank PDF. The expensive mistakes are in the dates, the ground eligibility, the compliance history and the proof of service."
              />
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/pricing" variant="primary">
                  See what's included
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/section-8-notice" variant="outline">
                  Read the Section 8 guide
                </ButtonLink>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Validity engine", "Deposit, EPC, gas, EICR, licensing, Information Sheet, ground eligibility and arrears threshold."],
                ["Date calculation", "The longest notice period across every ground, the earliest court date and the 12-month validity window."],
                ["Form 3A field map", "Every field in the order it appears, with the facts and particulars ready to copy."],
                ["Service evidence", "A certificate of service and an evidence checklist so you can prove what you did."],
                ["Rent schedule", "A Ground 8 / 10 / 11 arrears template that reconciles to the bank statements."],
                ["No subscription", "One-off price, instant download, 30-day re-download. No monthly trap."],
              ].map(([title, body]) => (
                <div key={title} className="rounded-2xl bg-surface p-5">
                  <p className="text-sm font-extrabold text-forest">{title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-forest text-white">
        <div className="container-page py-16 sm:py-24">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-lime">How it works</p>
          <h2 className="display mt-3 max-w-3xl text-3xl text-white sm:text-4xl">
            From &lsquo;my tenant owes rent&rsquo; to a downloaded pack in under 10 minutes.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              ["01", "Check the case", "Run the free checker. See the blockers and warnings before you pay — and before you serve."],
              ["02", "Build the pack", "Answer the guided questions. We calculate the dates, prepare the particulars and assemble the evidence list."],
              ["03", "Download and serve", "Pay securely, download the PDFs, copy the final wording onto the official form and keep the proof."],
            ].map(([number, title, body]) => (
              <div key={number} className="border-t border-white/15 pt-5">
                <span className="display text-4xl text-lime">{number}</span>
                <h3 className="display mt-2 text-2xl text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper-deep">
        <div className="container-page py-16 sm:py-24">
          <SectionHeading
            eyebrow="Pricing"
            title="One-off packs. No subscription."
            intro="A solicitor letter can cost £300+. A template can cost you months if it is wrong. The pack sits in between: a checked, guided preparation pack for the price of a takeaway."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <PriceCard product={products.section8} featured />
            <PriceCard product={products.rentIncrease} />
          </div>
          <p className="mt-5 text-center text-xs text-muted">
            Secure checkout via Dodo Payments · Instant download · 30-day re-download · England only
          </p>
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading
              eyebrow="Learn first"
              title="Straight answers, cited sources."
              intro="If you are not ready to buy, start with the free guides. They explain the 2026 rules in plain English and link to GOV.UK and the NRLA."
            />
            <ButtonLink href="/guides" variant="outline" className="mt-6">
              Browse all guides
              <IconArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="grid gap-3">
            {[
              ["/guides/how-to-serve-a-section-8-notice", "How to serve a Section 8 notice", "Who to serve, safe methods, deemed service and the evidence to keep."],
              ["/guides/section-8-rent-arrears-evidence", "Rent arrears evidence", "Ground 8, 10 and 11, the three-month threshold and the rent statement."],
              ["/guides/rent-increase-rules-2026", "Rent increase rules 2026", "Form 4A, two months' notice, the 12-month rule and the tribunal."],
              ["/guides/renters-rights-act-landlord-checklist", "Renters' Rights Act checklist", "The Phase 1 changes and the compliance jobs to do this week."],
            ].map(([href, title, body]) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start justify-between gap-4 rounded-2xl bg-surface p-5 transition hover:bg-paper-deep"
              >
                <div>
                  <p className="font-bold text-ink group-hover:text-forest">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </div>
                <IconArrowRight className="mt-1 h-4 w-4 shrink-0 text-forest" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-16 sm:pb-24">
        <SectionHeading eyebrow="FAQ" title="The questions landlords ask before buying." />
        <div className="mt-7">
          <Faq items={homeFaqs} />
        </div>
      </section>

      <CtaBand
        title="Do not serve an invalid notice."
        body="Run the free checker first. It takes two minutes, needs no signup, and tells you whether the case is ready for a pack."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free validity checker"
        secondaryHref="/pricing"
        secondaryLabel="Compare the packs"
      />
    </>
  );
}
