import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Editorial policy and how we research",
  description: "How PossessionPack researches, reviews, dates and corrects its England landlord guides, and how we use primary sources and AI-assisted drafting.",
  path: "/editorial-policy",
});

export default function EditorialPolicyPage() {
  return (
    <LegalShell
      title="Editorial policy"
      intro="How we research the law, date our content, use AI-assisted drafting, and correct mistakes."
      breadcrumb="Editorial policy"
      path="/editorial-policy"
    >
      <h2>Primary sources first</h2>
      <p>
        We build every guide and every rules table from primary sources: GOV.UK guidance, the prescribed forms,
        legislation.gov.uk, and the NRLA&apos;s published landlord guidance. Where we use a secondary source, we say so
        and link to it.
      </p>

      <h2>Review and dating</h2>
      <p>
        Every page shows a visible &quot;last reviewed&quot; or &quot;last updated&quot; date. The rules engine has a
        version date (29 November 2026) and the pack records it. When the forms, thresholds or notice periods change, we
        update the rules and the affected pages, then change the date.
      </p>

      <h2>AI-assisted drafting</h2>
      <p>
        We use AI-assisted tools to draft and structure content, then check the legal statements, the dates, the form
        references and the citations against the primary sources. We do not publish unreviewed AI output as legal
        guidance. If a guide has not been checked, it does not go live.
      </p>

      <h2>No fake credentials</h2>
      <p>
        We do not claim a solicitor wrote the content or reviewed the product unless that is true. The byline is the
        PossessionPack editorial team. If we add a named legal reviewer, we will say who they are and what they reviewed.
      </p>

      <h2>Corrections</h2>
      <p>
        If you find an error, email <a href={`mailto:${site.email}`}>{site.email}</a> with the page URL and the source.
        We will check it, correct it if needed, and update the page date. For a material legal error, we will add a
        visible correction note.
      </p>

      <h2>What we will not publish</h2>
      <ul>
        <li>Thin pages that repeat the same content for different keywords.</li>
        <li>Fake reviews, fake case studies or invented solicitor endorsements.</li>
        <li>&quot;Guaranteed valid&quot; or &quot;guaranteed possession&quot; claims.</li>
        <li>Content that encourages illegal eviction or harassment.</li>
        <li>Advice on Wales, Scotland or Northern Ireland without the correct local law.</li>
      </ul>

      <h2>Sources we rely on</h2>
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

      <p>
        Read the <Link href="/disclaimer">disclaimer</Link>, the{" "}
        <Link href="/legal-updates">legal updates log</Link> and the <Link href="/terms">terms of service</Link> for the
        limits of the product.
      </p>
    </LegalShell>
  );
}
