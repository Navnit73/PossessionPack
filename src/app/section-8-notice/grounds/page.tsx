import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Card, Pill } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { grounds } from "@/lib/legal/grounds";
import { IconAlert, IconArrowRight, IconCheck } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Section 8 grounds and notice periods (England 2026)",
  description: "All the common Section 8 grounds, their notice periods, what evidence you need, and how to choose the right ground after the Renters' Rights Act.",
  path: "/section-8-notice/grounds",
});

const faqs = [
  {
    question: "How many Section 8 grounds are there?",
    answer:
      "The Renters' Rights Act rewrote and renumbered Schedule 2 of the Housing Act 1988. There are now roughly 37 grounds, including new grounds for sale (1A) and student HMOs (4A). Most landlords use a small group: 1, 1A, 8, 10, 11, 12 and 14.",
  },
  {
    question: "Can I use more than one ground?",
    answer:
      "Yes. Many landlords plead Ground 8 with Grounds 10 and 11 as fallback. If the grounds have different notice periods, give the longest. Grounds 7A and 14 allow immediate proceedings, but mixing them with other grounds needs care.",
  },
  {
    question: "Which ground is easiest to prove?",
    answer:
      "Ground 8 is mandatory if you can prove at least three months' arrears at service and at the hearing. Grounds 10 and 11 are discretionary. Ground 1A (sale) is mandatory but needs four months' notice, and the date on the notice cannot fall in the first year. Ground 9 (suitable alternative accommodation) is discretionary.",
  },
  {
    question: "Can I use Ground 1 or 1A in the first year?",
    answer:
      "You can serve during the first year, but the date at question 2.1 of Form 3A must be on or after the tenancy's first anniversary. With four months' notice, that means serving from month 8 at the earliest. Both grounds also stop you re-letting or marketing the property from the day you serve until 12 months after the 2.1 date.",
  },
];

export default function GroundsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Section 8 notice", path: "/section-8-notice" },
            { name: "Grounds", path: "/section-8-notice/grounds" },
          ]),
          serviceSchema({
            name: "Section 8 Notice Pack",
            description: "Ground eligibility, notice-period calculation and Form 3A completion sheet.",
            path: "/section-8-notice/grounds",
            price: 3900,
          }),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Section 8 notice", href: "/section-8-notice" }, { label: "Grounds" }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">Grounds</Pill>
              <Pill tone="amber">England only</Pill>
            </div>
            <h1 className="display mt-5 text-[clamp(2.2rem,5vw,3.9rem)] text-forest">
              Section 8 grounds and notice periods.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              A Section 8 notice must rely on at least one ground in Schedule 2 of the Housing Act 1988. The ground
              decides the notice period, the evidence and whether the court has discretion. This table covers the
              grounds most landlords use, with the post-Renters&apos; Rights Act periods.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Ground</th>
                <th className="px-4 py-3">What it covers</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Notice</th>
                <th className="px-4 py-3">First 12 months?</th>
              </tr>
            </thead>
            <tbody>
              {grounds.map((ground) => (
                <tr key={ground.id} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-extrabold text-forest">{ground.id}</td>
                  <td className="px-4 py-3 text-ink/85">{ground.plain}</td>
                  <td className="px-4 py-3">
                    <span className={`pill ${ground.type === "mandatory" ? "pill-green" : "pill-amber"}`}>{ground.type}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{ground.notice.label}</td>
                  <td className="px-4 py-3 text-muted">{ground.first12Months ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          This table covers the grounds the product supports. The full Schedule 2 list is longer. Check the current
          wording on legislation.gov.uk and take advice for unusual grounds.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {[
            {
              title: "Arrears: 8, 10 and 11",
              body: "Ground 8 is mandatory at three months' arrears; 10 and 11 are discretionary fallbacks. The notice period is four weeks. Evidence: rent statement, tenancy agreement, bank statements.",
            },
            {
              title: "Sale or moving in: 1A and 1",
              body: "Both need four months' notice, the date at question 2.1 cannot fall in the first year of the tenancy, and both carry a re-letting restriction. Evidence: intention to sell or occupy.",
            },
            {
              title: "Breach or ASB: 12 and 14",
              body: "Ground 12 needs two weeks' notice and specific breach evidence. Ground 14 can be immediate but is discretionary and needs a dated incident log.",
            },
          ].map((item) => (
            <Card key={item.title} className="p-5">
              <h2 className="display text-2xl text-ink">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </Card>
          ))}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
          <article className="prose-pack min-w-0 max-w-none">
            <h2>How to choose the right ground</h2>
            <p>
              Start with the facts, not the outcome you want. If the tenant owes at least three months&apos; rent, Ground 8
              may be available, but you still need the evidence and the arrears must be at the threshold at the hearing.
              If the tenant owes less, Grounds 10 and 11 may be the better route, even though they are discretionary.
            </p>
            <p>
              If you want to sell, Ground 1A needs four months&apos; notice and a court date on or after the tenancy&apos;s first anniversary, so you can serve from month 8. If a
              family member wants to move in, Ground 1 has similar timing. Do not use these grounds if the real reason is
              something else; the court can test the intention.
            </p>
            <h2>Mixing grounds</h2>
            <p>
              You can plead more than one ground, but the longest notice period applies. Grounds 1, 1A and 4A have their
              own restrictions and should not be mixed casually with other grounds. If you include Ground 7A or 14,
              proceedings may begin immediately, but the other grounds may still need their own period.
            </p>
            <h2>Evidence for each ground</h2>
            <p>
              The notice must state the facts, and the court will expect evidence. A rent statement for arrears, a
              valuation or agent instruction for sale, a dated incident log for antisocial behaviour, and the tenancy
              clause for breach. The paid pack includes an evidence checklist per ground.
            </p>
          </article>
          <aside className="space-y-4">
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Free checker</p>
              <h2 className="display mt-1 text-2xl text-ink">Test the ground</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                See whether the ground is available, the notice period and the earliest court date.
              </p>
              <ButtonLink href="/section-8-notice/validity" variant="primary" className="mt-4 w-full">
                Run the checker
              </ButtonLink>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Paid pack</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Ground eligibility, particulars, Form 3A completion sheet and evidence checklist.
              </p>
              <p className="display mt-2 text-3xl text-forest">£39</p>
              <ButtonLink href="/build/section-8" variant="accent" className="mt-3 w-full">
                Build my pack
                <IconArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Card>
            <div className="rounded-2xl bg-[#fff7e2] p-5 text-sm leading-relaxed text-[#5c4300]">
              <IconAlert className="mb-2 h-5 w-5" />
              <strong>Ground 8 is assessed twice.</strong> If the tenant pays down the arrears before the hearing, the
              mandatory ground can fail. Plead Grounds 10 and 11 as fallback.
            </div>
          </aside>
        </div>
      </div>

      <section className="container-page pb-16">
        <h2 className="display text-3xl text-ink">Grounds FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-5 text-xs text-muted">
          Sources:{" "}
          <Link href="https://www.legislation.gov.uk/ukpga/1988/50/schedule/2" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            Housing Act 1988, Schedule 2
          </Link>{" "}
          and the{" "}
          <Link href="https://www.nrla.org.uk/resources/ending-your-tenancy/section-8-notice" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            NRLA Section 8 guide
          </Link>
          .
        </p>
      </section>

      <CtaBand
        title="Not sure which ground fits?"
        body="The free checker asks a handful of questions and tells you whether the ground is available, how long the notice is, and what would block it."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Check the ground free"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
