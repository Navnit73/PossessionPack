import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy policy — how we handle your data",
  description: "How PossessionPack collects, uses, stores and protects personal data under UK GDPR, including orders, checker leads and payment data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy policy"
      intro="How we handle personal data when you use the checker, build a pack or contact us."
      breadcrumb="Privacy"
      path="/privacy"
    >
      <h2>Who we are</h2>
      <p>
        {site.legalEntity} is the data controller for the personal data described in this policy. Contact:{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Checker:</strong> the answers you enter, which run in your browser. If you ask for the checklist, we store your email and the result summary.</li>
        <li><strong>Order:</strong> name, correspondence address, property address, tenant names, tenancy dates, rent, ground and compliance answers.</li>
        <li><strong>Payment:</strong> email, order reference and the payment identifier from Dodo Payments. We do not receive or store card numbers.</li>
        <li><strong>Technical:</strong> IP address and user agent for fraud prevention, security and rate limiting.</li>
        <li><strong>Support:</strong> the content of your emails to us.</li>
      </ul>

      <h2>Lawful basis</h2>
      <ul>
        <li><strong>Contract:</strong> to prepare and deliver the pack you ordered.</li>
        <li><strong>Legitimate interests:</strong> to prevent fraud, secure the service and improve the product.</li>
        <li><strong>Consent:</strong> for marketing emails, if you opt in. You can withdraw at any time.</li>
        <li><strong>Legal obligation:</strong> to keep accounting and tax records.</li>
      </ul>

      <h2>How long we keep it</h2>
      <ul>
        <li><strong>Order and case data:</strong> up to 6 years for accounting, tax and dispute purposes, unless you ask us to delete it earlier and we are not required to keep it.</li>
        <li><strong>Download tokens:</strong> 30 days, then the link expires. The order record remains for the period above.</li>
        <li><strong>Leads:</strong> until you unsubscribe or ask us to delete them.</li>
        <li><strong>Server logs:</strong> up to 12 months.</li>
      </ul>

      <h2>Who we share it with</h2>
      <ul>
        <li><strong>Dodo Payments:</strong> payment processing. Dodo Payments handles card data under its own privacy policy.</li>
        <li><strong>MongoDB Atlas:</strong> database hosting.</li>
        <li><strong>Hosting provider:</strong> application hosting.</li>
        <li><strong>Email provider:</strong> transactional email, if configured.</li>
        <li><strong>Professional advisers:</strong> if required to respond to a legal claim or regulatory request.</li>
      </ul>
      <p>
        Some providers may process data outside the UK. Where they do, we rely on the UK adequacy regulations or the
        UK International Data Transfer Addendum.
      </p>

      <h2>Cookies</h2>
      <p>
        We use only essential cookies and similar storage needed to run the site and checkout. We do not use advertising
        cookies or third-party analytics at launch. If we add analytics, we will ask for consent first. See the{" "}
        <Link href="/cookies">cookie policy</Link> for the storage we use.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right to access, correct, delete, restrict or object to the processing of your personal data, and
        to data portability. Email <a href={`mailto:${site.email}`}>{site.email}</a>. You can complain to the
        Information Commissioner&apos;s Office at <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>.
      </p>

      <h2>Security</h2>
      <p>
        We use HTTPS, signed payment verification, access tokens for downloads and access controls on the database. No
        system is perfect; if you suspect a security issue, email us immediately. Read the{" "}
        <Link href="/security">security page</Link> for the detail.
      </p>

      <h2>Changes</h2>
      <p>
        We may update this policy. The date at the top shows the last change. Read the{" "}
        <Link href="/terms">terms</Link> and the <Link href="/refunds">refund policy</Link> too.
      </p>
    </LegalShell>
  );
}
