import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Security and data protection",
  description:
    "How PossessionPack protects landlord and tenant data: HTTPS, access controls, payment isolation, download-token expiry, retention and subprocessors.",
  path: "/security",
});

const subprocessors = [
  ["MongoDB Atlas", "Database hosting", "Stores order and case data; provider-managed encryption at rest"],
  ["Dodo Payments", "Payment processing", "Card data is handled by Dodo Payments; we never receive or store card numbers"],
  ["Application host", "Website and API hosting", "Serves the site and generates packs; HTTPS in transit"],
  ["Resend (optional)", "Transactional email", "Sends the receipt and download link if email is enabled"],
];

export default function SecurityPage() {
  return (
    <LegalShell
      title="Security and data protection"
      intro="You are trusting us with tenant names, addresses and case facts. This page explains what we hold, where it goes and how we limit access."
      breadcrumb="Security"
      path="/security"
    >
      <h2>Data minimisation</h2>
      <p>
        We collect what the pack needs: landlord and tenant names, property address, tenancy dates, rent, ground and
        compliance answers. We do not ask for bank statements or identity documents. The free checker runs in your
        browser; we only store an email if you ask us to send the checklist.
      </p>

      <h2>In transit and at rest</h2>
      <p>
        The site is served over HTTPS. Database and hosting providers apply encryption at rest where available. We do
        not claim a specific certification; the exact controls depend on the providers you configure at deployment.
      </p>

      <h2>Payments</h2>
      <p>
        Card payments are processed by Dodo Payments&apos; hosted checkout. We do not receive or store card numbers, CVVs
        or bank credentials. Our servers verify payment status via Dodo Payments&apos; API and Standard Webhooks
        signatures before releasing a pack.
      </p>

      <h2>Access and downloads</h2>
      <ul>
        <li>Customer data is accessed only by the service and authorised operators.</li>
        <li>Download links use a long random token and expire after 30 days.</li>
        <li>Each order has a separate access token used during checkout.</li>
        <li>Files are served with private, no-store cache headers.</li>
        <li>Admin access is protected by a separate token and is excluded from search indexing.</li>
      </ul>

      <h2>Retention</h2>
      <ul>
        <li>Order and case data: up to 6 years for accounting, tax and dispute purposes.</li>
        <li>Download links: 30 days, then expired.</li>
        <li>Checker leads: until you unsubscribe or ask us to delete them.</li>
        <li>Server logs: up to 12 months.</li>
      </ul>
      <p>
        You can ask us to delete data earlier where we are not required to keep it. See the{" "}
        <Link href="/privacy">privacy policy</Link> for your rights.
      </p>

      <h2>Subprocessors</h2>
      <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Subprocessor table">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead>
            <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Purpose</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {subprocessors.map(([provider, purpose, notes]) => (
              <tr key={provider} className="border-t border-line align-top">
                <td className="px-4 py-3 font-semibold text-ink">{provider}</td>
                <td className="px-4 py-3 text-muted">{purpose}</td>
                <td className="px-4 py-3 text-muted">{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Incident response</h2>
      <p>
        If we become aware of a personal data breach, we will investigate, contain it, and notify affected customers
        and the Information Commissioner&apos;s Office where required. Report a suspected issue to{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>

      <h2>What this page is not</h2>
      <p>
        This is a plain-English summary, not a security guarantee or a substitute for your own due diligence. If you
        are a letting agent or a larger organisation, ask us for the current data processing terms before sending
        client data.
      </p>

      <p>
        Read the <Link href="/cookies">cookie policy</Link> and the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    </LegalShell>
  );
}
