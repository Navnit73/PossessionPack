import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { Alert, ButtonLink, Card, Pill, SectionHeading } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { products } from "@/lib/products";
import { IconArrowRight, IconCheck, IconClock, IconScale } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Rent increase notice England 2026 — Form 4A and Section 13",
  description: "How to increase rent in England in 2026: Form 4A, two months' notice, the 12-month rule, once-a-year increases and the tenant's tribunal challenge.",
  path: "/rent-increase-notice",
});

const faqs = [
  {
    question: "What form do I use to increase rent in 2026?",
    answer:
      "Private landlords in England must use Form 4A for a Section 13 rent increase. It is a prescribed form, not a free-text letter.",
  },
  {
    question: "How much notice do I need to give?",
    answer:
      "At least two months. The notice period runs from service, not from the date on the form. Check deemed service if you post it.",
  },
  {
    question: "Can I increase rent in the first year?",
    answer:
      "No. The first increase cannot start until 52 weeks after the tenancy began. Later increases need 52 weeks (sometimes 53) since the last increase. The new rent must also start on a rent day, at the beginning of a tenancy period.",
  },
  {
    question: "Can the tenant challenge the increase?",
    answer:
      "Yes. The tenant can refer the rent to the First-tier Tribunal before the proposed start date. The tribunal decides the open-market rent, but the tenant never has to pay more than the rent you proposed, and the new rent does not apply until the tribunal decides.",
  },
  {
    question: "Can I increase rent more than once a year?",
    answer:
      "No. Under Section 13 each increase must start at least 52 weeks after the previous one (53 weeks in some cases, see Note A3 on Form 4A). A notice proposing an earlier date is invalid.",
  },
];

export default function RentIncreasePage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Rent increase notice", path: "/rent-increase-notice" },
          ]),
          serviceSchema({
            name: "Rent Increase Pack (Form 4A)",
            description: products.rentIncrease.description,
            path: "/rent-increase-notice",
            price: products.rentIncrease.price,
          }),
          faqSchema(faqs),
        ]}
      />

      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Rent increase notice" }]} />
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <div className="flex flex-wrap gap-2">
                <Pill tone="dark">Form 4A</Pill>
                <Pill tone="amber">England only</Pill>
              </div>
              <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
                Rent increase notice in England: the 2026 rules.
              </h1>
              <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink/75">
                Since 1 May 2026, a rent increase on an assured periodic tenancy in England must use the Section 13
                process and Form 4A. Two months&apos; notice, no increase in the first year, and no more than one increase
                in any 12-month period.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/build/rent-increase" variant="accent">
                  Build my Form 4A pack — £29
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/rent-increase-notice/form-4a" variant="outline">
                  Form 4A guide
                </ButtonLink>
              </div>
            </div>
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper-deep text-forest">
                  <IconClock className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">The three date rules</p>
                  <p className="font-bold text-ink">Latest date controls</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  "At least 2 months after service",
                  "52 weeks after the tenancy began (first increase)",
                  "52 weeks since the last increase, on a rent day",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-sm text-ink/85">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    {item}
                  </p>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#fff7e2] p-3 text-xs leading-relaxed text-[#5c4300]">
                <strong>Common mistake:</strong> serving two months before the anniversary but forgetting the last
                increase was only eight months ago.
              </div>
            </Card>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <article className="prose-pack min-w-0 max-w-none">
            <h2>What the law requires</h2>
            <p>
              A Section 13 notice must be on Form 4A. It proposes a new rent and a date the new rent starts. The tenant
              must get at least two months&apos; notice. The first increase cannot start until 52 weeks after the
              tenancy began, later increases need 52 weeks (sometimes 53) since the last one, and the new rent must
              start at the beginning of a tenancy period (a rent day).
            </p>
            <p>
              The tenant can refer the proposed rent to the First-tier Tribunal before the start date. The tribunal
              decides the open-market rent, but the tenant will not pay more than you proposed and the new rent does
              not apply until the tribunal decides. Keep evidence of comparable rents, especially for a larger increase.
            </p>

            <h2>The three date rules in practice</h2>
            <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-4 py-3">Rule</th>
                    <th className="px-4 py-3">Earliest date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <td className="px-4 py-3 font-semibold text-ink">Two months&apos; notice</td>
                    <td className="px-4 py-3 text-muted">Service date + 2 months</td>
                  </tr>
                  <tr className="border-t border-line">
                    <td className="px-4 py-3 font-semibold text-ink">First increase</td>
                    <td className="px-4 py-3 text-muted">Tenancy start + 52 weeks</td>
                  </tr>
                  <tr className="border-t border-line">
                    <td className="px-4 py-3 font-semibold text-ink">Later increases</td>
                    <td className="px-4 py-3 text-muted">Last increase + 52 weeks (53 in some cases), then the next rent day</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2>Worked example</h2>
            <p>
              A tenancy started on 1 August 2025. The last increase took effect on 1 August 2026. The earliest date for
              the next increase is 1 August 2027. If the landlord serves Form 4A on 1 June 2027, the two-month notice
              period ends on 1 August 2027, so the new rent can start then. Serving on 15 June 2027 pushes the earliest
              start to 15 August 2027.
            </p>

            <Alert tone="warn" title="Do not backdate the new rent">
              The new rent starts on the date in the notice, not the date you sent it. Charging the higher rent before
              the lawful start date can create a dispute and may undermine the notice.
            </Alert>

            <h2>What if the tenant refuses to pay?</h2>
            <p>
              A rent increase notice does not automatically create arrears if the tenant pays the old amount. The legal
              position depends on the facts and the tenancy. Keep the notice, the proof of service and the rent records,
              and take advice before starting a possession claim.
            </p>

            <h2>What the pack adds</h2>
            <p>
              The Form 4A pack calculates the latest of the three dates, gives you a field-by-field completion sheet,
              explains the tribunal challenge and includes a certificate of service. It is a one-off £29, not a
              subscription.
            </p>
          </article>

          <aside className="space-y-4">
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Paid pack</p>
              <h2 className="display mt-1 text-2xl text-ink">Rent Increase Pack</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Form 4A completion sheet, date check, tribunal explainer and certificate of service.
              </p>
              <p className="display mt-3 text-3xl text-forest">£29</p>
              <ButtonLink href="/build/rent-increase" variant="accent" className="mt-3 w-full">
                Build my pack
              </ButtonLink>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Related</p>
              <div className="mt-3 space-y-2 text-sm font-semibold text-forest">
                <Link href="/rent-increase-notice/form-4a" className="block hover:underline">
                  Form 4A field guide →
                </Link>
                <Link href="/guides/rent-increase-rules-2026" className="block hover:underline">
                  Rent increase rules 2026 →
                </Link>
                <Link href="/section-8-notice" className="block hover:underline">
                  Section 8 notices →
                </Link>
              </div>
            </Card>
            <div className="rounded-2xl bg-surface p-5 text-sm leading-relaxed text-muted">
              <IconScale className="mb-2 h-5 w-5 text-forest" />
              <strong className="text-ink">Not legal advice.</strong> The pack prepares documents and checks answers. It
              does not guarantee a tribunal outcome.
            </div>
          </aside>
        </div>
      </div>

      <section className="container-page pb-16">
        <SectionHeading eyebrow="FAQ" title="Rent increase questions." />
        <div className="mt-7">
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        title="Check the dates before you serve."
        body="The Form 4A pack calculates the latest of the two-month, first-year and once-a-year dates, then gives you the completion sheet and proof of service."
        primaryHref="/build/rent-increase"
        primaryLabel="Build my £29 pack"
        secondaryHref="/pricing"
        secondaryLabel="Compare the packs"
      />
    </>
  );
}
