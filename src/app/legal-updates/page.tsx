import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Legal updates — rules and form review log",
  description:
    "The current rules baseline for PossessionPack, what changed on 1 May 2026, and how we review Form 3A, Form 4A, Ground 8 and the Information Sheet.",
  path: "/legal-updates",
});

const updates = [
  {
    date: "29 November 2026",
    title: "Rules baseline reviewed",
    body: "Reviewed the Section 8 grounds, Form 3A references, Ground 8 three-month threshold, Form 4A timing rules, the Renters' Rights Act Information Sheet and the written-statement duty against GOV.UK and NRLA guidance.",
    tag: "Product review",
  },
  {
    date: "1 May 2026",
    title: "Renters' Rights Act Phase 1 in force",
    body: "Section 21 abolished for private landlords in England; assured periodic tenancies; new Section 8 grounds; Form 3A for Section 8 notices; Form 4A for Section 13 rent increases; new information duties.",
    tag: "Statutory change",
  },
  {
    date: "31 May 2026",
    title: "Information Sheet deadline for existing tenancies",
    body: "Most landlords had to give the Renters' Rights Act Information Sheet 2026 to existing tenants by this date. New tenancies need the prescribed written information at the start.",
    tag: "Statutory deadline",
  },
];

export default function LegalUpdatesPage() {
  return (
    <LegalShell
      title="Legal updates"
      intro="A dated record of the rules and forms behind the product. This is not legal advice; it is a maintenance log so you can see what the pack is based on."
      breadcrumb="Legal updates"
      path="/legal-updates"
    >
      <h2>Current rules baseline</h2>
      <p>
        <strong>29 November 2026.</strong> The rules engine and the pack copy were checked against the sources below on
        this date. The pack records the same baseline. If you buy after a later update, the pack you receive will show
        the date it was generated.
      </p>

      <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Legal update log">
        <table className="w-full min-w-[700px] border-collapse text-sm">
          <thead>
            <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Update</th>
              <th className="px-4 py-3">Type</th>
            </tr>
          </thead>
          <tbody>
            {updates.map((update) => (
              <tr key={`${update.date}-${update.title}`} className="border-t border-line align-top">
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink">{update.date}</td>
                <td className="px-4 py-3">
                  <p className="font-bold text-ink">{update.title}</p>
                  <p className="mt-1 text-muted">{update.body}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="pill pill-green">{update.tag}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>What triggers a review</h2>
      <ul>
        <li>A new or amended prescribed form on GOV.UK.</li>
        <li>A change to the Section 8 grounds, notice periods or Ground 8 threshold.</li>
        <li>A change to the Form 4A process or the 12-month rent-increase rules.</li>
        <li>A change to the Information Sheet or the written-statement requirements.</li>
        <li>A court decision or NRLA guidance that changes how a check should work.</li>
      </ul>

      <h2>Sources we check</h2>
      <ul>
        <li>
          <a href="https://www.gov.uk/guidance/assured-tenancy-forms" target="_blank" rel="noopener noreferrer">
            GOV.UK — assured tenancy forms
          </a>
        </li>
        <li>
          <a href="https://www.gov.uk/guidance/renters-rights-act-an-overview-for-landlords" target="_blank" rel="noopener noreferrer">
            GOV.UK — Renters&apos; Rights Act overview for landlords
          </a>
        </li>
        <li>
          <a href="https://www.legislation.gov.uk/ukpga/1988/50/schedule/2" target="_blank" rel="noopener noreferrer">
            Housing Act 1988, Schedule 2
          </a>
        </li>
        <li>
          <a href="https://www.nrla.org.uk/resources/ending-your-tenancy/section-8-notice" target="_blank" rel="noopener noreferrer">
            NRLA — Section 8 notice guide
          </a>
        </li>
        <li>
          <a href="https://www.legislation.gov.uk/uksi/2026/324/contents/made" target="_blank" rel="noopener noreferrer">
            SI 2026/324 — written information
          </a>
        </li>
      </ul>

      <h2>What this log does not do</h2>
      <p>
        It does not give legal advice or guarantee that a form or ground is correct for your facts. Check the current
        prescribed form on GOV.UK before serving and take advice for a contested case.
      </p>

      <h2>Report an error</h2>
      <p>
        If you think a rule, date or form reference is wrong, email{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a> with the page URL and your source. We will check it and update
        this log if a correction is needed.
      </p>

      <p>
        Related: <Link href="/section-8-notice/form-3a">Form 3A guide</Link>,{" "}
        <Link href="/rent-increase-notice/form-4a">Form 4A guide</Link> and the{" "}
        <Link href="/editorial-policy">editorial policy</Link>.
      </p>
    </LegalShell>
  );
}
