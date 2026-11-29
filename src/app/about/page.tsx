import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About PossessionPack — England landlord packs",
  description: "Why PossessionPack exists, how it differs from a template shop, and the limits of a document preparation service for England landlords.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalShell
      title="About PossessionPack"
      intro="A focused preparation service for England landlords who need a Section 8 or Form 4A pack without paying a solicitor for a standard notice."
      breadcrumb="About"
      path="/about"
    >
      <h2>Why this exists</h2>
      <p>
        Section 21 was abolished in England on 1 May 2026. Every private landlord possession claim now starts with a
        Section 8 notice, a legal ground, the correct notice period and evidence. At the same time, the rent-increase
        process moved to Form 4A and a stricter set of date rules.
      </p>
      <p>
        Most landlords do not need a £300 solicitor letter for a standard notice. They need the facts, the dates, the
        form fields and the proof of service in the right order. That is what this service prepares.
      </p>

      <h2>What we do</h2>
      <ul>
        <li>Check the answers against the rules reviewed on 29 November 2026.</li>
        <li>Calculate the notice period or the earliest lawful rent-start date.</li>
        <li>Prepare a field-by-field completion sheet for the current prescribed form.</li>
        <li>Provide a validity checklist, evidence checklist and certificate of service.</li>
        <li>Deliver the pack as a PDF download after a secure payment.</li>
      </ul>

      <h2>What we do not do</h2>
      <ul>
        <li>We are not a law firm and we do not provide legal advice.</li>
        <li>We do not replace the official Form 3A or Form 4A.</li>
        <li>We do not guarantee that a court will make a possession order.</li>
        <li>We do not cover Wales, Scotland or Northern Ireland.</li>
        <li>We do not handle contested hearings or represent you.</li>
      </ul>

      <h2>How we research</h2>
      <p>
        Every rule and every guide is checked against GOV.UK, legislation.gov.uk and the NRLA. We publish the date of
        the last review, cite the primary source, and correct errors when they are found. Read the{" "}
        <Link href="/editorial-policy">editorial policy</Link> for the full process.
      </p>

      <h2>Who runs it</h2>
      <p>
        {site.legalEntity} is an independent UK publisher. The service is built for England landlords and letting
        agents. There is no call centre and no legal team behind the checkout; if you need advice on a contested case,
        instruct a housing solicitor.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about an order or the product: <a href={`mailto:${site.email}`}>{site.email}</a>. We aim to reply
        within two working days. We cannot give legal advice by email.
      </p>
    </LegalShell>
  );
}
