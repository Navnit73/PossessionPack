import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Cookie policy — essential storage only",
  description:
    "How PossessionPack uses cookies and browser storage: no advertising cookies, no analytics, and the session storage used by the pack wizards.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalShell
      title="Cookie policy"
      intro="We keep this short because we use very little: no advertising cookies, no third-party analytics, and no cookie banner for tracking you do not need to consent to."
      breadcrumb="Cookies"
      path="/cookies"
    >
      <h2>What we use</h2>
      <p>
        The site uses <strong>strictly necessary storage</strong> to make the checker and wizards work. We do not use
        advertising cookies, cross-site tracking, or analytics that profile you. We do not sell data.
      </p>

      <div className="not-prose overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Cookie and storage table">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead>
            <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Purpose</th>
              <th className="px-4 py-3">Duration</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["pp-section8-draft-v1", "Browser sessionStorage", "Keeps your Section 8 wizard answers while you move between steps", "Until the tab is closed"],
              ["pp-rent-increase-draft-v1", "Browser sessionStorage", "Keeps your Form 4A wizard answers while you move between steps", "Until the tab is closed"],
              ["Dodo Payments checkout", "Third-party cookies / storage set by Dodo Payments", "Fraud prevention and payment processing during hosted checkout", "Set and controlled by Dodo Payments"],
            ].map(([name, type, purpose, duration]) => (
              <tr key={name} className="border-t border-line align-top">
                <td className="px-4 py-3 font-semibold text-ink">{name}</td>
                <td className="px-4 py-3 text-muted">{type}</td>
                <td className="px-4 py-3 text-muted">{purpose}</td>
                <td className="px-4 py-3 text-muted">{duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>No first-party cookies</h2>
      <p>
        We do not set a login cookie, an advertising cookie or an analytics cookie. The draft answers stay in your
        browser&apos;s session storage and are cleared when you close the tab. They are not sent to us until you create
        an order.
      </p>

      <h2>Dodo Payments</h2>
      <p>
        When you proceed to the hosted checkout, Dodo Payments may set cookies or similar storage to process the payment
        and prevent fraud. Those are controlled by Dodo Payments, not by us. Read{" "}
        <a href="https://dodopayments.com/privacy-policy" target="_blank" rel="noopener noreferrer">
          Dodo Payments&apos; privacy policy
        </a>{" "}
        for details.
      </p>

      <h2>How to control storage</h2>
      <p>
        You can clear cookies and site data in your browser settings, use a private window, or block third-party
        cookies. Blocking Dodo Payments storage may stop card payments from working.
      </p>

      <h2>Changes</h2>
      <p>
        If we add analytics or advertising in future, we will update this page and ask for consent before setting
        non-essential cookies.
      </p>

      <p>
        Read the <Link href="/privacy">privacy policy</Link> for the personal data we process, and the{" "}
        <Link href="/security">security page</Link> for how we protect it.
      </p>
    </LegalShell>
  );
}
