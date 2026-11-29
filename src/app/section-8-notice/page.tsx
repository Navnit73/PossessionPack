import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Card, Pill, SectionHeading, Alert } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { IconAlert, IconArrowRight, IconCheck, IconClock, IconFile, IconShield } from "@/components/icons";
import { products } from "@/lib/products";
import { grounds } from "@/lib/legal/grounds";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Section 8 notice 2026 — Form 3A, grounds and periods",
  description: "The 2026 Section 8 notice rules for England: Form 3A, notice periods, Ground 8 arrears, validity checks and service evidence. Free checker and £39 preparation pack.",
  path: "/section-8-notice",
});

const faqs = [
  {
    question: "What form do I use for a Section 8 notice in 2026?",
    answer:
      "Private landlords in England must use Form 3A for a Section 8 notice served on or after 1 May 2026. Form 3 is now for social landlords. Always download the current version from GOV.UK.",
  },
  {
    question: "How much notice does a Section 8 notice need?",
    answer:
      "It depends on the ground. Grounds 1, 1A, 2, 4A, 6 and 6B need four months; Grounds 7 and 9 need two months; Grounds 8, 10 and 11 need four weeks; Grounds 12, 13, 15 and 17 need two weeks; with Ground 7A or 14 you can apply to court immediately. If you use more than one ground, the longest period applies, unless Ground 7A or 14 is included.",
  },
  {
    question: "Can I still use Section 21?",
    answer:
      "No. Section 21 was abolished in England on 1 May 2026. Every private landlord possession claim now needs a Section 8 ground, unless the tenant agrees to leave or the tenancy ends another way.",
  },
  {
    question: "How long is a Section 8 notice valid?",
    answer:
      "You can use it to apply to court for up to 12 months from the date of service. After that, you need to serve a fresh notice.",
  },
  {
    question: "What is the Ground 8 threshold?",
    answer:
      "At least three months' rent for a monthly tenancy, or 13 weeks' rent for a weekly or fortnightly tenancy. The arrears must be at that level when the notice is served and again at the hearing.",
  },
];

const commonGrounds = grounds.filter((ground) => ["1", "1A", "8", "10", "11", "12", "14"].includes(ground.id));

export default function Section8Page() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Section 8 notice", path: "/section-8-notice" },
          ]),
          serviceSchema({
            name: "Section 8 Notice Pack",
            description: products.section8.description,
            path: "/section-8-notice",
            price: products.section8.price,
          }),
          faqSchema(faqs),
        ]}
      />

      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Section 8 notice" }]} />
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <div className="flex flex-wrap gap-2">
                <Pill tone="dark">England only</Pill>
                <Pill tone="amber">Updated 29 November 2026</Pill>
              </div>
              <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
                Section 8 notice in England: the 2026 rules.
              </h1>
              <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink/75">
                Section 21 is abolished. Private landlords now need a legal ground, the prescribed Form 3A, the correct
                notice period and evidence. This page explains what changed, how long each ground needs, and the checks
                that decide whether the notice is worth serving.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/section-8-notice/validity" variant="accent">
                  Check your notice free
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/build/section-8" variant="primary">
                  Build my pack — £39
                </ButtonLink>
              </div>
            </div>
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper-deep text-forest">
                  <IconClock className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">The short version</p>
                  <p className="font-bold text-ink">Form 3A + a valid ground + the longest notice period</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  "Section 21 gone from 1 May 2026",
                  "Form 3A for private landlords",
                  "Ground 8 needs 3 months' arrears",
                  "Notice valid for 12 months",
                  "Serve every tenant and keep proof",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-sm text-ink/85">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    {item}
                  </p>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#fff7e2] p-3 text-xs leading-relaxed text-[#5c4300]">
                <strong>Important:</strong> a notice on an old form, or for the wrong period, can fail. Check before you
                serve.
              </div>
            </Card>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <article className="prose-pack min-w-0 max-w-none">
            <h2>What a Section 8 notice is</h2>
            <p>
              A Section 8 notice is the formal notice a landlord in England serves before asking the court for
              possession of a property let on an assured tenancy. It must rely on at least one ground in Schedule 2 of
              the Housing Act 1988. Since 1 May 2026, private landlords must use <strong>Form 3A</strong>, not the old
              Form 3.
            </p>
            <p>
              The notice does not end the tenancy by itself. If the tenant does not leave by the date in the notice, you
              need a possession order from the court. The notice is the first step, and a defective notice can delay the
              whole claim by months.
            </p>

            <h2>Notice periods for the common grounds</h2>
            <p>
              The notice period depends on the ground. If you use more than one ground, the <strong>longest</strong>{" "}
              period applies to the whole notice. The table below covers the grounds most landlords use.
            </p>
            <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
              <table className="w-full min-w-[620px] border-collapse text-sm">
                <thead>
                  <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-4 py-3">Ground</th>
                    <th className="px-4 py-3">What it covers</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Minimum notice</th>
                  </tr>
                </thead>
                <tbody>
                  {commonGrounds.map((ground) => (
                    <tr key={ground.id} className="border-t border-line align-top">
                      <td className="px-4 py-3 font-extrabold text-forest">{ground.id}</td>
                      <td className="px-4 py-3 text-ink/85">{ground.plain}</td>
                      <td className="px-4 py-3 text-muted">{ground.type === "mandatory" ? "Mandatory" : "Discretionary"}</td>
                      <td className="px-4 py-3 font-semibold text-ink">{ground.notice.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2>What must be on Form 3A</h2>
            <ul>
              <li>The full name of every tenant and the property address, including the postcode.</li>
              <li>Each ground relied on, with the <strong>full statutory wording</strong> and the facts supporting it.</li>
              <li>The earliest date on which court proceedings can begin, calculated from the longest notice period.</li>
              <li>The landlord or agent&apos;s name, address, signature and the date.</li>
              <li>Clear particulars: rent, payment frequency, missed dates, amounts, breach details or incident log.</li>
            </ul>

            <h2>The checks that decide whether the notice is valid</h2>
            <p>
              A notice can be on the right form and still fail. Before serving, check the deposit, the EPC, the gas
              safety record, the EICR, any property licence, the Renters&apos; Rights Act Information Sheet, and whether
              the ground is available on the facts. The free checker walks through these in about two minutes.
            </p>

            <Alert tone="warn" title="The three-month trap">
              Ground 8 now requires three months&apos; rent (or 13 weeks) at service <strong>and</strong> at the hearing.
              If you serve at two months, you are relying on the old rule. The notice can be invalid, and you may lose
              months.
            </Alert>

            <h2>What to do next</h2>
            <p>
              If you are ready to serve, use the free checker first. If the case is clean, the Section 8 pack gives you
              the Form 3A completion sheet, the notice calculation, the validity checklist, the arrears schedule and the
              certificate of service.
            </p>
          </article>

          <aside className="space-y-4">
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Free tool</p>
              <h2 className="display mt-1 text-2xl text-ink">Is your notice ready?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Answer 12 questions. See the blockers, the warnings and the earliest court date.
              </p>
              <ButtonLink href="/section-8-notice/validity" variant="primary" className="mt-4 w-full">
                Run the checker
              </ButtonLink>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Paid pack</p>
              <h2 className="display mt-1 text-2xl text-ink">Section 8 pack</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Form 3A completion sheet, validity check, arrears schedule, certificate of service and next steps.
              </p>
              <p className="display mt-3 text-3xl text-forest">£39</p>
              <ButtonLink href="/build/section-8" variant="accent" className="mt-3 w-full">
                Build my pack
              </ButtonLink>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Related</p>
              <div className="mt-3 space-y-2 text-sm font-semibold text-forest">
                <Link href="/section-8-notice/form-3a" className="block hover:underline">
                  Form 3A completion guide →
                </Link>
                <Link href="/section-8-notice/grounds" className="block hover:underline">
                  Grounds and notice periods →
                </Link>
                <Link href="/guides/how-to-serve-a-section-8-notice" className="block hover:underline">
                  How to serve the notice →
                </Link>
                <Link href="/guides/section-8-rent-arrears-evidence" className="block hover:underline">
                  Rent arrears evidence →
                </Link>
              </div>
            </Card>
          </aside>
        </div>
      </div>

      <section className="container-page pb-16">
        <SectionHeading eyebrow="FAQ" title="Section 8 questions, answered." />
        <div className="mt-7">
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        title="Check the case before you pay a solicitor."
        body="The free checker shows the blockers and the earliest court date. If the case is ready, the £39 pack prepares the facts, the form and the evidence."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
