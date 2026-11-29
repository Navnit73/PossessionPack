import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { Alert, ButtonLink, Card, Pill } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconFile, IconInfo } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Renters' Rights Act Information Sheet 2026",
  description: "Who must give the Renters' Rights Act Information Sheet 2026, the 31 May 2026 deadline, how to serve it and what to keep as proof.",
  path: "/renters-rights-act-information-sheet",
});

const faqs = [
  {
    question: "Who has to give the Information Sheet?",
    answer:
      "Most landlords and letting agents in England with an existing tenancy had to give the Information Sheet 2026 to every tenant named on the agreement by 31 May 2026. For new tenancies, give it at the start.",
  },
  {
    question: "Can I email the Information Sheet?",
    answer:
      "Yes, if you send the official PDF as an attachment to an email or text message. You can also print it and post it or hand it over. Keep proof of when and how you sent it.",
  },
  {
    question: "What if I miss the deadline?",
    answer:
      "Serve it now and keep proof. A missing Information Sheet can lead to a fine and can undermine your compliance record. Take advice if a tenant or council has raised it.",
  },
  {
    question: "Is the Information Sheet the same as a written statement of terms?",
    answer:
      "No. The Information Sheet explains the tenant's rights under the Renters' Rights Act. The written statement of terms is the prescribed information about the tenancy itself for new tenancies from 1 May 2026.",
  },
];

export default function InformationSheetPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Information Sheet 2026", path: "/renters-rights-act-information-sheet" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Information Sheet 2026" }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">Free guide</Pill>
              <Pill tone="amber">England only</Pill>
            </div>
            <h1 className="display mt-5 text-[clamp(2.2rem,5vw,3.8rem)] text-forest">
              The Renters&apos; Rights Act Information Sheet 2026.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              Most landlords had to give the official Information Sheet to every tenant by 31 May 2026. For new
              tenancies, give it at the start. It is a short document, but the proof of service matters as much as the
              PDF.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <article className="prose-pack min-w-0 max-w-none">
            <h2>What it is</h2>
            <p>
              The Information Sheet 2026 is a government-produced document that explains how the Renters&apos; Rights Act
              affects a tenant&apos;s tenancy. It is not a tenancy agreement and it is not the written statement of
              terms. It is a separate information duty.
            </p>
            <p>
              You can download the official PDF from GOV.UK. Use the official version, not a retyped copy. Give it to
              every tenant named on the agreement.
            </p>

            <h2>Who needed it, and when</h2>
            <ul>
              <li>
                <strong>Existing tenancies with a written agreement before 1 May 2026:</strong> give the Information
                Sheet by <strong>31 May 2026</strong>.
              </li>
              <li>
                <strong>New tenancies from 1 May 2026:</strong> give it at the start of the tenancy.
              </li>
              <li>
                <strong>Verbal tenancy made before 1 May 2026:</strong> give the prescribed written information instead
                (see our written statement guide).
              </li>
            </ul>

            <Alert tone="warn" title="Serve every tenant">
              Give it to every tenant named on the agreement, not just the lead tenant. Keep a record for each name.
            </Alert>

            <h2>How to serve it</h2>
            <p>
              The government guidance allows a printed copy posted or handed over, or the official PDF attached to an
              email or text message. If you email it, keep the sent email and the delivery headers. If you post it, keep
              the postal receipt. If you hand it over, keep a note of the date and, where possible, a witness.
            </p>

            <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Proof to keep</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Printed and posted", "Postal receipt, copy of the PDF and covering letter"],
                    ["Hand delivered", "Date, time, witness note, photo of the document"],
                    ["Email attachment", "Sent email, delivery headers, copy of the PDF"],
                    ["Text message attachment", "Message log, copy of the PDF"],
                  ].map(([method, proof]) => (
                    <tr key={method} className="border-t border-line">
                      <td className="px-4 py-3 font-semibold text-ink">{method}</td>
                      <td className="px-4 py-3 text-muted">{proof}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2>Why it matters for possession</h2>
            <p>
              A missing Information Sheet can lead to a fine and can undermine your compliance record. It is also one of
              the checks a tenant or court may raise in a possession claim. If you are serving a Section 8 notice, put
              the Information Sheet and proof of service in the pack.
            </p>

            <h2>Common mistakes</h2>
            <ul>
              <li>Giving it to one tenant and not the others.</li>
              <li>Sending a link instead of the official PDF attachment.</li>
              <li>Using a retyped or outdated version.</li>
              <li>Not keeping proof of when it was sent.</li>
              <li>Confusing it with the written statement of terms.</li>
            </ul>

            <h2>Checklist</h2>
            <ul>
              <li>Download the official PDF from GOV.UK.</li>
              <li>List every tenant named on the agreement.</li>
              <li>Send the PDF to each tenant using an allowed method.</li>
              <li>Record the date, time and method.</li>
              <li>Keep the proof with the tenancy records.</li>
              <li>If you are serving Section 8, include the proof in the pack.</li>
            </ul>
          </article>

          <aside className="space-y-4">
            <Card className="p-5">
              <IconFile className="h-5 w-5 text-forest" />
              <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-muted">Official source</p>
              <h2 className="display mt-1 text-xl text-ink">Download the PDF</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Use the government version, not a retyped copy.
              </p>
              <a
                href="https://www.gov.uk/government/publications/the-renters-rights-act-information-sheet-2026"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline mt-4 w-full"
              >
                GOV.UK Information Sheet
              </a>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Serving Section 8?</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                The free checker includes the Information Sheet as one of the validity checks.
              </p>
              <ButtonLink href="/section-8-notice/validity" variant="primary" className="mt-3 w-full">
                Run the checker
                <IconArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Card>
            <div className="rounded-2xl bg-surface p-5 text-sm leading-relaxed text-muted">
              <IconInfo className="mb-2 h-5 w-5 text-forest" />
              <strong className="text-ink">Not legal advice.</strong> This guide is general information for England.
              Check GOV.UK for the current version.
            </div>
          </aside>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/written-statement-of-terms" variant="outline">
            Written statement of terms guide
          </ButtonLink>
          <ButtonLink href="/guides/renters-rights-act-landlord-checklist" variant="outline">
            Full RRA landlord checklist
          </ButtonLink>
        </div>
      </div>

      <section className="container-page pb-16">
        <h2 className="display text-3xl text-ink">Information Sheet FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-5 text-xs text-muted">
          Source:{" "}
          <Link href="https://www.gov.uk/guidance/tenancy-agreements-written-information-for-your-tenant" className="font-semibold text-forest underline" target="_blank" rel="noopener noreferrer">
            GOV.UK — tenancy agreements: written information for your tenant
          </Link>
          .
        </p>
      </section>

      <CtaBand
        title="Keep the proof, not just the PDF."
        body="If you are serving a Section 8 notice, the Information Sheet is one of the checks. Run the free checker to see whether it is in order."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Check the case free"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
