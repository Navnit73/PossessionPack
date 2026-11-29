import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms of service — PossessionPack",
  description: "The terms that apply when you use PossessionPack, buy a digital pack, download a PDF and use the England-only preparation service.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalShell
      title="Terms of service"
      intro="The contract between you and PossessionPack when you use the site or buy a pack."
      breadcrumb="Terms"
      path="/terms"
    >
      <h2>1. Who we are</h2>
      <p>
        {site.legalEntity} operates {site.name}. Contact: <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>

      <h2>2. What the service is</h2>
      <p>
        {site.name} is a document preparation service. We use the answers you provide to prepare a pack containing a
        case summary, a completion sheet, a validity or eligibility checklist, a certificate of service and supporting
        guidance. The pack is a preparation aid. It is not legal advice, a solicitor service, or a substitute for the
        prescribed government form.
      </p>

      <h2>3. England only</h2>
      <p>
        The service is for assured tenancies in England. It does not cover Wales, Scotland or Northern Ireland. If you
        use it for a property outside England, you are responsible for the consequences.
      </p>

      <h2>4. Your responsibilities</h2>
      <ul>
        <li>Give accurate, complete and current information.</li>
        <li>Check the current prescribed form on GOV.UK before serving anything.</li>
        <li>Serve every tenant using a permitted method and keep the evidence.</li>
        <li>Do not use the pack for illegal eviction, harassment or discrimination.</li>
        <li>Take legal advice for contested, unusual or high-value cases.</li>
      </ul>

      <h2>5. No legal advice</h2>
      <p>
        We are not a law firm and we do not provide legal advice. No solicitor-client relationship is created. The
        pack does not guarantee that a court will accept a notice or make a possession order. The law can change after
        the review date shown in the pack.
      </p>

      <h2>6. Payment and delivery</h2>
      <p>
        Prices are shown in pounds sterling and include any applicable VAT unless stated otherwise. Payment is processed
        by Dodo Payments. After a successful payment, the download page is shown and the pack is available for 30 days. If
        the download fails, contact us and we will restore access.
      </p>

      <h2>7. Digital content and cancellation</h2>
      <p>
        The pack is digital content delivered immediately. At checkout you agree to immediate delivery and acknowledge
        that you lose the 14-day right to cancel once the download starts. This does not affect your rights if the
        content is faulty or not as described. See the <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>8. Intellectual property</h2>
      <p>
        We own the pack format, the checklists and the original text. You may use the pack for your own tenancy or for
        a tenancy you manage on behalf of a client. You may not resell, publish or redistribute the pack as a template.
      </p>

      <h2>9. Liability</h2>
      <p>
        Nothing in these terms limits liability for death or personal injury caused by negligence, fraud, or any
        liability that cannot be limited by law. Subject to that, we are not liable for indirect or consequential loss,
        loss of rent, loss of a court case, or losses caused by inaccurate information you supplied or by a failure to
        check the current form.
      </p>

      <h2>10. Governing law</h2>
      <p>
        These terms are governed by the law of England and Wales. The courts of England and Wales have exclusive
        jurisdiction, subject to any mandatory consumer rights.
      </p>

      <h2>11. Changes</h2>
      <p>
        We may update these terms. The date at the top shows the last change. The terms in force when you buy apply to
        that purchase.
      </p>
    </LegalShell>
  );
}
