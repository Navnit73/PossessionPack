import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { Alert, ButtonLink, Card, Pill } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { IconArrowRight, IconInfo } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Written statement of terms (England 2026)",
  description: "What the written statement of terms must contain for new tenancies from 1 May 2026, when to give it, the penalties and how it differs from the Information Sheet.",
  path: "/written-statement-of-terms",
});

const faqs = [
  {
    question: "When do I need to give the written statement of terms?",
    answer:
      "For a new tenancy created on or after 1 May 2026, give the prescribed written information before the tenancy is signed or otherwise agreed. The requirements are in SI 2026/324.",
  },
  {
    question: "Is it the same as a tenancy agreement?",
    answer:
      "It can be included in a written tenancy agreement, but it must contain the prescribed information. An old agreement may not include it, so check the schedule before relying on a template.",
  },
  {
    question: "What is the penalty for not giving it?",
    answer:
      "A tenant can complain to the local council, and a fine of up to £7,000 may apply. It can also undermine the compliance picture in a possession claim.",
  },
  {
    question: "Does it replace the Information Sheet?",
    answer:
      "No. The Information Sheet explains the tenant's rights under the Act. The written statement sets out the key terms of the tenancy. For existing tenancies with a written agreement, the Information Sheet is the relevant document.",
  },
];

const checklist = [
  "The parties: landlord name and address, tenant name(s).",
  "The property address.",
  "The type of tenancy and that it is periodic.",
  "The rent, payment frequency and payment method.",
  "When the rent can be reviewed and how.",
  "The deposit amount, scheme and prescribed information.",
  "Utilities, council tax and other charges.",
  "Repairs, access and the landlord's obligations.",
  "Pets, alterations, subletting and assignment.",
  "How the tenancy can end, including tenant notice.",
  "The Information Sheet and any other prescribed documents.",
  "Signatures and the date the information was given.",
];

export default function WrittenStatementPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Written statement of terms", path: "/written-statement-of-terms" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Written statement of terms" }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">Free guide</Pill>
              <Pill tone="amber">New tenancies from 1 May 2026</Pill>
            </div>
            <h1 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)] text-forest">
              Written statement of terms for new tenancies.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              For tenancies created on or after 1 May 2026, landlords in England must give tenants prescribed written
              information about the key terms before the tenancy is agreed. The requirements are in SI 2026/324, and an
              old tenancy agreement may not be enough.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <article className="prose-pack min-w-0 max-w-none">
            <h2>What the duty requires</h2>
            <p>
              The written statement is not a new type of tenancy agreement. It is a set of prescribed information about
              the tenancy that must be given to the tenant before the tenancy is signed or agreed. It can be included in
              a written agreement, or given separately, but it must contain the required content.
            </p>
            <p>
              The relevant regulations are the Assured Tenancies (Private Rented Sector) (Written Statement of Terms etc
              and Information Sheet) (England) Regulations 2026, SI 2026/324. Read the schedule before you rely on a
              template.
            </p>

            <Alert tone="warn" title="An old tenancy agreement may not comply">
              A pre-2026 agreement may not include the prescribed content. If you are creating a new tenancy, check the
              schedule and update the document, or give the information separately.
            </Alert>

            <h2>When to give it</h2>
            <p>
              Give it before the tenancy is signed or otherwise agreed. Keep proof of when it was given. If you use an
              agent, make sure the agent gives it at the right time and keeps the record.
            </p>

            <h2>What it should cover</h2>
            <p>
              The exact schedule controls, but the practical content includes the parties, the property, the rent, the
              deposit, the tenant&apos;s obligations, the landlord&apos;s obligations, repairs, access, pets, ending the
              tenancy and the prescribed information. Use the checklist below as a starting point, then check SI 2026/324.
            </p>

            <div className="not-prose rounded-2xl bg-surface p-5">
              <ul className="grid gap-2 sm:grid-cols-2">
                {checklist.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-snug text-ink/85">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#edf8ef] text-[10px] font-extrabold text-success">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <h2>Penalties and possession</h2>
            <p>
              A tenant can complain to the local council if the written information is missing, and a fine of up to
              £7,000 may apply. A missing document can also undermine the compliance picture in a possession claim. If
              you are serving a Section 8 notice, keep the written statement and proof of when it was given with the pack.
            </p>

            <h2>Written statement vs Information Sheet</h2>
            <p>
              The Information Sheet explains the tenant&apos;s rights under the Renters&apos; Rights Act. The written
              statement sets out the key terms of the tenancy. Existing tenancies with a written agreement before 1 May
              2026 needed the Information Sheet; new tenancies need the written information as well.
            </p>

            <h2>Practical steps</h2>
            <ol>
              <li>Read the schedule to SI 2026/324 and the GOV.UK guidance.</li>
              <li>Update your tenancy agreement or prepare a separate written statement.</li>
              <li>Give it to every tenant before the tenancy is agreed.</li>
              <li>Keep a signed copy and proof of the date.</li>
              <li>Review it when the law or the tenancy terms change.</li>
            </ol>
          </article>

          <aside className="space-y-4">
            <Card className="p-5">
              <IconInfo className="h-5 w-5 text-forest" />
              <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-muted">Official source</p>
              <h2 className="display mt-1 text-xl text-ink">SI 2026/324</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The statutory instrument setting out the written information requirements.
              </p>
              <a
                href="https://www.legislation.gov.uk/uksi/2026/324/contents/made"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline mt-4 w-full"
              >
                Read the SI
              </a>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Serving Section 8?</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                The written statement is one of the validity checks in the free checker.
              </p>
              <ButtonLink href="/section-8-notice/validity" variant="primary" className="mt-3 w-full">
                Check the case
                <IconArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Card>
            <div className="rounded-2xl bg-surface p-5 text-sm leading-relaxed text-muted">
              <strong className="text-ink">Not legal advice.</strong> Check the current schedule and take advice for
              unusual tenancies.
            </div>
          </aside>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/renters-rights-act-information-sheet" variant="outline">
            Information Sheet guide
          </ButtonLink>
          <ButtonLink href="/guides/renters-rights-act-landlord-checklist" variant="outline">
            Full RRA checklist
          </ButtonLink>
        </div>
      </div>

      <section className="container-page pb-16">
        <h2 className="display text-3xl text-ink">Written statement FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-5 text-xs text-muted">
          Sources:{" "}
          <Link href="https://www.gov.uk/guidance/tenancy-agreements-written-information-for-your-tenant" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            GOV.UK written information guidance
          </Link>{" "}
          and{" "}
          <Link href="https://www.legislation.gov.uk/uksi/2026/324/contents/made" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            SI 2026/324
          </Link>
          .
        </p>
      </section>

      <CtaBand
        title="New tenancy? Check the terms."
        body="The written statement is separate from the Information Sheet. If you are also serving a Section 8 notice, the free checker shows whether the compliance documents are in order."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/renters-rights-act-information-sheet"
        secondaryLabel="Information Sheet guide"
      />
    </>
  );
}
