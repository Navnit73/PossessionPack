import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Card, Pill } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconFile } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Form 3A guide — Section 8 notice (England 2026)",
  description: "How to complete Form 3A in 2026: the fields, the statutory ground wording, the earliest court date, the particulars and the mistakes that invalidate a Section 8 notice.",
  path: "/section-8-notice/form-3a",
});

const faqs = [
  {
    question: "Can I download a fillable Form 3A?",
    answer:
      "GOV.UK publishes the current prescribed form and a separate legal-wording document. Use the current version for private landlords in England. A third-party copy may be out of date.",
  },
  {
    question: "Do I have to quote the full legal wording of the ground?",
    answer:
      "Yes. Form 3A requires the full legal text of each ground relied on. Copy it from the official legal-wording document, then add your facts. A summary or paraphrase is not enough.",
  },
  {
    question: "What date goes in the 'earliest date' field?",
    answer:
      "The date calculated from the longest notice period of the grounds you use. If you include Ground 7A or 14, court proceedings may begin immediately, but the other grounds may still need their own period.",
  },
  {
    question: "Can I sign Form 3A as the agent?",
    answer:
      "An authorised agent can usually sign, but the form must identify the landlord and the capacity. Check the current form and take advice if you are unsure.",
  },
];

const fields = [
  ["To (tenant)", "Every tenant named on the tenancy, using the full legal name and the property address."],
  ["Property", "Full address, including the postcode. Match the tenancy agreement."],
  ["Landlord / agent", "Name, address and capacity. Keep the correspondence address current."],
  ["Grounds", "Each ground relied on, with the full statutory wording and the facts supporting it."],
  ["Particulars", "Rent, frequency, missed dates, amounts, breach details or a dated incident log."],
  ["Earliest court date", "Service date plus the longest notice period. Check deemed service."],
  ["Signature and date", "Sign and date the form. Keep a signed copy."],
];

export default function Form3APage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Section 8 notice", path: "/section-8-notice" },
            { name: "Form 3A", path: "/section-8-notice/form-3a" },
          ]),
          serviceSchema({
            name: "Section 8 Notice Pack",
            description: "Form 3A completion sheet, validity check and service evidence.",
            path: "/section-8-notice/form-3a",
            price: 3900,
          }),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Section 8 notice", href: "/section-8-notice" }, { label: "Form 3A" }]} />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <div className="flex flex-wrap gap-2">
                <Pill tone="dark">Form 3A</Pill>
                <Pill tone="amber">England only</Pill>
              </div>
              <h1 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)] text-forest">
                Form 3A, field by field.
              </h1>
              <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
                Form 3A is the prescribed Section 8 notice for private landlords in England from 1 May 2026. It is not a
                blank letter. It needs the right ground, the full statutory wording, the facts and the correct earliest
                court date. This page maps the fields and the mistakes.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/build/section-8" variant="primary">
                  Build the completion sheet — £39
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/section-8-notice/validity" variant="outline">
                  Check the case free
                </ButtonLink>
              </div>
            </div>
            <Card className="p-6">
              <IconFile className="h-6 w-6 text-forest" />
              <h2 className="display mt-3 text-2xl text-ink">The form is prescribed for a reason</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                A notice that does not use the current form, omits a ground or gives the wrong notice period can be
                challenged. The court will not fix it for you.
              </p>
              <div className="mt-4 space-y-2">
                {["Current Form 3A", "Full ground wording", "Longest notice period", "Every tenant named"].map((item) => (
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
          <h2>The fields on Form 3A</h2>
          <p>
            The exact layout can change when the form is reissued, so always download the current version from GOV.UK.
            The content below is the information the form requires, in the order most versions use.
          </p>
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

          <h2>The three things that invalidate most notices</h2>
          <h3>1. An old form or old grounds</h3>
          <p>
            Form 3 is now for social landlords. A 2024 template may cite grounds that were removed or renumbered, or
            miss the new four-month periods. Download the current form and the current legal wording.
          </p>
          <h3>2. The wrong notice period</h3>
          <p>
            The longest ground controls. Ground 1A needs four months; Ground 8 needs four weeks; Ground 12 needs two
            weeks. If you cite Ground 1A and Ground 8 together, you need four months, not four weeks.
          </p>
          <h3>3. Weak particulars</h3>
          <p>
            The court needs the facts, not conclusions. For arrears, give the rent, frequency, missed dates and amount.
            For breach or antisocial behaviour, give dates, incidents, witnesses and evidence.
          </p>

          <h2>What to do with the completed form</h2>
          <p>
            Serve every tenant using a permitted method, keep proof, and complete a certificate of service. Apply to
            court within 12 months of service if the tenant does not leave. Do not change the locks or remove belongings
            without a court order.
          </p>
        </article>

        <div className="mt-10 rounded-2xl bg-paper-deep p-6 sm:p-8">
          <h2 className="display text-3xl text-ink">Want the fields filled in for you?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The Section 8 pack gives you a completion sheet with the parties, grounds, particulars and dates in the
            order Form 3A uses, plus a validity checklist and a certificate of service.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/build/section-8" variant="primary">
              Build my pack — £39
              <IconArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/section-8-notice/grounds" variant="outline">
              Compare the grounds
            </ButtonLink>
          </div>
        </div>
      </div>

      <section className="container-page pb-16">
        <h2 className="display text-3xl text-ink">Form 3A FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-5 text-xs text-muted">
          Sources:{" "}
          <Link href="https://www.gov.uk/guidance/assured-tenancy-forms" className="font-semibold text-forest underline" rel="noopener noreferrer" target="_blank">
            GOV.UK assured tenancy forms
          </Link>{" "}
          and the{" "}
          <Link href="https://www.nrla.org.uk/resources/ending-your-tenancy/section-8-notice" className="font-semibold text-forest underline" rel="noopener noreferrer" target="_blank">
            NRLA Section 8 guide
          </Link>
          .
        </p>
      </section>

      <CtaBand
        title="The form is only half the job."
        body="The other half is the ground, the notice period, the compliance history and the proof of service. The free checker covers those before you pay."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
