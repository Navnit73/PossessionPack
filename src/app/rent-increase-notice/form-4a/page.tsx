import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { Alert, ButtonLink, Card, Pill } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconFile } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Form 4A rent increase notice — field guide (England 2026)",
  description: "How to complete Form 4A for a Section 13 rent increase in England: the fields, the two-month notice, the 12-month rule and the tenant's tribunal challenge.",
  path: "/rent-increase-notice/form-4a",
});

const faqs = [
  {
    question: "Can I use a letter instead of Form 4A?",
    answer:
      "No. A Section 13 rent increase in England must use the prescribed Form 4A. A free-text letter or an old Form 4 may be challenged.",
  },
  {
    question: "What date do I put on Form 4A?",
    answer:
      "The date you serve the notice, and the date the new rent starts. The start date must be at least two months after service, satisfy the 52-week rules, and fall on a rent day.",
  },
  {
    question: "Can I increase the rent by any amount?",
    answer:
      "There is no statutory cap, but the tenant can refer the rent to the First-tier Tribunal before the start date. The tribunal decides the open-market rent; the tenant will not pay more than you proposed. Keep evidence of comparable rents.",
  },
  {
    question: "What if the tenant does not sign?",
    answer:
      "The tenant does not need to sign Form 4A. You need to serve it and prove service. Keep the notice, the certificate of service and the evidence.",
  },
];

const fields = [
  ["1.1–1.2 Tenant(s) and property", "Every tenant on a joint tenancy, and the address of the premises."],
  ["2.1–2.3 Landlord", "Name, contact address, and optional phone and email (the tenant and tribunal may serve documents by email)."],
  ["3.1–3.3 Agent", "Only if an agent is acting."],
  ["4.1 Current rent", "The rent now payable and how often (per week, fortnight, four weeks or month)."],
  ["4.2–4.4 Dates", "Tenancy start, the most recent increase, and the first increase after 11 February 2003 (decides 52 or 53 weeks)."],
  ["4.5 New rent", "The proposed rent, on the same tenancy period."],
  ["4.6 Start date", "The latest of: service + 2 months, 52 weeks after the tenancy began, and 52 (or 53) weeks after the last increase, moved to the next rent day."],
  ["4.7 Charges", "Council tax, water, fuel, communications and fixed service charges included in the rent, or 'nil'."],
  ["Signature", "Landlord or agent signs, prints their name and dates it. Joint landlords each sign or one signs for all."],
];

export default function Form4APage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Rent increase notice", path: "/rent-increase-notice" },
            { name: "Form 4A", path: "/rent-increase-notice/form-4a" },
          ]),
          serviceSchema({
            name: "Rent Increase Pack (Form 4A)",
            description: "Form 4A completion sheet, date check and certificate of service.",
            path: "/rent-increase-notice/form-4a",
            price: 2900,
          }),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Rent increase notice", href: "/rent-increase-notice" }, { label: "Form 4A" }]} />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <div className="flex flex-wrap gap-2">
                <Pill tone="dark">Form 4A</Pill>
                <Pill tone="amber">England only</Pill>
              </div>
              <h1 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)] text-forest">
                Form 4A, field by field.
              </h1>
              <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
                Form 4A is the prescribed notice for a Section 13 rent increase in England. It must state the current
                rent, the new rent and the date the new rent starts. The date is where most notices go wrong.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/build/rent-increase" variant="primary">
                  Build the completion sheet — £29
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/guides/rent-increase-rules-2026" variant="outline">
                  Read the rules
                </ButtonLink>
              </div>
            </div>
            <Card className="p-6">
              <IconFile className="h-6 w-6 text-forest" />
              <h2 className="display mt-3 text-2xl text-ink">The date is the whole game</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The new rent cannot start until the latest of the three dates. A notice served too early is not
                enforceable for the date it proposes.
              </p>
              <div className="mt-4 space-y-2">
                {["Service + 2 months", "Tenancy start + 52 weeks", "Last increase + 52 weeks, on a rent day"].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-sm text-ink/85">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    {item}
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <article className="prose-pack min-w-0 max-w-none">
          <h2>The fields on Form 4A</h2>
          <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
            <table className="w-full min-w-[620px] border-collapse text-sm">
              <thead>
                <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-4 py-3">Field</th>
                  <th className="px-4 py-3">What to put</th>
                </tr>
              </thead>
              <tbody>
                {fields.map(([field, detail]) => (
                  <tr key={field} className="border-t border-line align-top">
                    <td className="px-4 py-3 font-extrabold text-forest">{field}</td>
                    <td className="px-4 py-3 text-ink/85">{detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>The three mistakes to avoid</h2>
          <h3>1. Using the wrong form</h3>
          <p>
            Form 4A is the prescribed form for a private sector assured tenancy. An old Form 4, a letter or a template
            from another jurisdiction can be challenged. Download the current version from GOV.UK.
          </p>
          <h3>2. Getting the date wrong</h3>
          <p>
            The two-month rule is only one of the three. If the last increase was eight months ago, the new rent cannot
            start until 52 weeks after that increase, even if the two months have passed. The date must also be a rent
            day: if the tenancy began on the 20th, the new rent must start on the 20th.
          </p>
          <h3>3. Increasing more than once a year</h3>
          <p>
            A notice proposing a start date less than 52 weeks after the last increase is invalid. If you need to correct
            a figure, take advice before serving another notice.
          </p>

          <Alert tone="warn" title="The tenant can challenge">
            The tenant can refer the rent to the First-tier Tribunal before the start date. The tribunal decides the
            open-market rent; the tenant will not pay more than you proposed. Keep evidence of comparable rents.
          </Alert>

          <h2>Serving the notice</h2>
          <p>
            Serve every tenant, keep proof and complete a certificate of service. The tenant does not need to sign the
            form. If you post it, check deemed service and count the two months from the deemed date.
          </p>

          <h2>What the pack adds</h2>
          <p>
            The £29 pack calculates the latest lawful start date, gives you a field-by-field completion sheet, explains
            the tribunal challenge and includes a certificate of service and next-steps guide.
          </p>
        </article>

        <div className="mt-10 rounded-2xl bg-paper-deep p-6 sm:p-8">
          <h2 className="display text-3xl text-ink">Want the dates checked for you?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The Form 4A pack takes the current rent, the proposed rent and the key dates, then calculates the earliest
            lawful start date and prepares the completion sheet.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/build/rent-increase" variant="primary">
              Build my pack — £29
            </ButtonLink>
            <ButtonLink href="/rent-increase-notice" variant="outline">
              Rent increase guide
            </ButtonLink>
          </div>
        </div>
      </div>

      <section className="container-page pb-16">
        <h2 className="display text-3xl text-ink">Form 4A FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-5 text-xs text-muted">
          Sources:{" "}
          <Link href="https://www.gov.uk/guidance/assured-tenancy-forms" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            GOV.UK assured tenancy forms
          </Link>{" "}
          and{" "}
          <Link href="https://www.gov.uk/guidance/renters-rights-act-an-overview-for-landlords" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            the Renters&apos; Rights Act overview
          </Link>
          .
        </p>
      </section>

      <CtaBand
        title="A rent increase is not a letter."
        body="Use Form 4A, get the date right, and keep proof of service. The £29 pack does the date arithmetic and prepares the completion sheet."
        primaryHref="/build/rent-increase"
        primaryLabel="Build my £29 pack"
        secondaryHref="/rent-increase-notice"
        secondaryLabel="Read the rules"
      />
    </>
  );
}
