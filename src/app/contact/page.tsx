import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { ButtonLink, Card } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact PossessionPack — order and product support",
  description: "Contact PossessionPack about an order, download or product question, what we can help with, and what we cannot advise on by email.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalShell
      title="Contact"
      intro="Questions about an order, a download or the product? Email us. We cannot give legal advice by email."
      breadcrumb="Contact"
      path="/contact"
    >
      <h2>Email</h2>
      <ul>
        <li>
          <strong>Order &amp; product support:</strong>{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </li>
        <li>
          <strong>General enquiries:</strong>{" "}
          <a href={`mailto:${site.helloEmail}`}>{site.helloEmail}</a>
        </li>
      </ul>
      <p>We aim to reply within two working days. Include your order reference (it starts with LP-) if you have one.</p>
      <p>
        For a faster answer, check the <a href="/faqs">FAQs</a> or use the <a href="/order/lookup">order lookup</a>.
      </p>

      <div className="not-prose my-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Order</p>
          <h2 className="display mt-1 text-xl text-ink">Find your pack</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Use the email and LP- reference from your receipt.</p>
          <ButtonLink href="/order/lookup" variant="primary" className="mt-4 w-full">
            Order lookup
          </ButtonLink>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Before buying</p>
          <h2 className="display mt-1 text-xl text-ink">See the sample</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Download the watermarked sample pack, no email needed.</p>
          <ButtonLink href="/sample-pack" variant="outline" className="mt-4 w-full">
            Free sample
          </ButtonLink>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">Questions</p>
          <h2 className="display mt-1 text-xl text-ink">Read the FAQs</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Most product, payment and form questions are answered there.</p>
          <ButtonLink href="/faqs" variant="outline" className="mt-4 w-full">
            Browse FAQs
          </ButtonLink>
        </Card>
      </div>

      <h2>What we can help with</h2>
      <ul>
        <li>A download link that has expired or will not open.</li>
        <li>A duplicate payment or a failed payment.</li>
        <li>A question about what is included in a pack.</li>
        <li>A factual correction to a guide.</li>
        <li>An accessibility issue with the site.</li>
      </ul>

      <h2>What we cannot help with</h2>
      <ul>
        <li>Legal advice on your possession case.</li>
        <li>Whether a court will accept a notice or make an order.</li>
        <li>Drafting a notice for facts the wizard does not cover.</li>
        <li>Wales, Scotland or Northern Ireland notices.</li>
      </ul>

      <h2>Urgent or contested cases</h2>
      <p>
        If the tenant has legal representation, the case is already in court, or the facts are unusual, instruct a
        housing solicitor. Do not rely on a document preparation service for a contested hearing.
      </p>

      <h2>Postal address</h2>
      {site.address ? (
        <p>{site.address}</p>
      ) : (
        <p>
          Our registered address is available on request. Email us before sending a formal notice or a data request and
          we will provide the correct address.
        </p>
      )}
      {site.companyNumber ? <p>Company number: {site.companyNumber}</p> : null}
    </LegalShell>
  );
}
