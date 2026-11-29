import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Card, Pill, SectionHeading } from "@/components/ui";
import { PriceCard, CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { products } from "@/lib/products";
import { IconCheck, IconLock } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Pricing — Section 8 and Form 4A packs from £29",
  description: "One-off Section 8 (£39) and Form 4A (£29) preparation packs. Validity checks, completion sheets, certificates of service and instant PDF download. No subscription.",
  path: "/pricing",
});

const faqs = [
  {
    question: "Is the price really one-off?",
    answer:
      "Yes. Both packs are one-off purchases. There is no subscription and no automatic renewal. The download link stays valid for 30 days.",
  },
  {
    question: "What is included in the Section 8 pack?",
    answer:
      "The Form 3A completion sheet, the notice-period calculation, a validity and compliance checklist, a rent arrears schedule, a certificate of service, an evidence checklist and a next-steps guide.",
  },
  {
    question: "What is included in the Form 4A pack?",
    answer:
      "The Form 4A completion sheet, the two-month and 12-month date checks, the earliest lawful rent-start date, the tribunal explainer, a certificate of service and a next-steps guide.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Because the pack is a digital product delivered immediately, you agree to waive the 14-day cancellation right at checkout. If the download fails or you are charged twice, contact us and we will fix it or refund it. See the refund policy.",
  },
  {
    question: "Do I need a subscription for updates?",
    answer:
      "No. The pack includes the rules version and the date it was reviewed. If the law changes, you can buy a fresh pack. We do not lock updates behind a subscription.",
  },
];

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
          ]),
          serviceSchema({
            name: "Section 8 Notice Pack",
            description: products.section8.description,
            path: "/pricing",
            price: products.section8.price,
          }),
          serviceSchema({
            name: "Rent Increase Pack (Form 4A)",
            description: products.rentIncrease.description,
            path: "/pricing",
            price: products.rentIncrease.price,
          }),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Pricing" }]} />
          <div className="max-w-3xl">
            <Pill tone="dark">One-off pricing</Pill>
            <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
              Pay for the pack. Not a subscription.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              A solicitor letter can cost £300+. A stale template can cost you months. The pack sits in between: a
              checked, guided preparation pack for the price of a takeaway.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <PriceCard product={products.section8} featured />
          <PriceCard product={products.rentIncrease} />
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          Not ready to buy?{" "}
          <Link href="/sample-pack" className="font-bold text-forest underline underline-offset-4">
            Download the free watermarked sample
          </Link>
          .
        </p>

        <div className="mt-12 overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead>
              <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-4 py-3">What you get</th>
                <th className="px-4 py-3">Section 8 — £39</th>
                <th className="px-4 py-3">Form 4A — £29</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Guided case wizard", true, true],
                ["Validity / eligibility checks", true, true],
                ["Notice-period or date calculation", true, true],
                ["Field-by-field completion sheet", true, true],
                ["Certificate of service", true, true],
                ["Evidence checklist", true, false],
                ["Rent arrears schedule", true, false],
                ["Form 3A next steps", true, false],
                ["Form 4A tribunal explainer", false, true],
                ["Instant PDF download", true, true],
                ["30-day re-download", true, true],
              ].map(([label, section8, rent]) => (
                <tr key={String(label)} className="border-t border-line">
                  <td className="px-4 py-3 font-semibold text-ink">{label}</td>
                  <td className="px-4 py-3 text-center">
                    {section8 ? <IconCheck className="mx-auto h-4 w-4 text-success" /> : <span className="text-muted">—</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {rent ? <IconCheck className="mx-auto h-4 w-4 text-success" /> : <span className="text-muted">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Secure checkout", "Card payments are processed by Dodo Payments. We never see or store your card details.", <IconLock key="lock" className="h-5 w-5" />],
            ["Instant delivery", "The download page appears after payment. The ZIP contains individual PDFs and a README.", <IconCheck key="check" className="h-5 w-5" />],
            ["No subscription", "One-off price. No auto-renewal. No monthly trap.", <IconCheck key="check2" className="h-5 w-5" />],
          ].map(([title, body, icon]) => (
            <Card key={String(title)} className="p-5">
              <span className="text-forest">{icon}</span>
              <p className="mt-2 text-sm font-extrabold text-ink">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </Card>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-paper-deep p-6">
          <h2 className="display text-2xl text-ink">What the pack is not</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            It is not legal advice, not a law firm, and not a guarantee that a court will make a possession order. It
            does not replace the prescribed government form. You transfer the final wording onto the current Form 3A or
            Form 4A and check it before service.
          </p>
        </div>
      </section>

      <section className="container-page pb-16">
        <SectionHeading eyebrow="FAQ" title="Pricing questions." />
        <div className="mt-7">
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        title="Start with the free check."
        body="If the case is not ready, the checker tells you before you pay. If it is ready, the pack prepares the facts, dates and evidence."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
