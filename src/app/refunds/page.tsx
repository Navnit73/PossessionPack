import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Refund policy — digital packs",
  description: "When PossessionPack refunds a digital pack, what is excluded, how to request a refund, and how to fix a failed download.",
  path: "/refunds",
});

export default function RefundsPage() {
  return (
    <LegalShell
      title="Refund policy"
      intro="Digital packs are delivered immediately. This policy explains the limited cases where we refund."
      breadcrumb="Refunds"
      path="/refunds"
    >
      <h2>The short version</h2>
      <p>
        Because the pack is digital content delivered immediately, you agree at checkout to waive the 14-day
        cancellation right once the download starts. We still refund if the pack is faulty, the download fails and we
        cannot fix it, or you are charged twice.
      </p>

      <h2>When we refund</h2>
      <ul>
        <li>You were charged twice for the same order.</li>
        <li>The download link is broken and we cannot restore access.</li>
        <li>The PDFs are corrupted or materially different from what the product page described.</li>
        <li>A payment was taken but no order was created, and we cannot create it.</li>
      </ul>

      <h2>When we do not refund</h2>
      <ul>
        <li>You changed your mind after downloading the pack.</li>
        <li>You entered the wrong facts, dates or names, or used the pack for a different property.</li>
        <li>The court or tenant challenges the notice because of a legal issue we warned about.</li>
        <li>You did not check the current prescribed form on GOV.UK before serving.</li>
        <li>You used the pack outside England.</li>
      </ul>

      <h2>How to request a refund</h2>
      <p>
        Email <a href={`mailto:${site.email}`}>{site.email}</a> within 14 days of purchase with your order reference
        (it starts with LP-), the email used at checkout, and what went wrong. We aim to reply within two working days.
      </p>

      <h2>Chargebacks</h2>
      <p>
        Please contact us before starting a chargeback. A chargeback can take longer than a direct refund and may
        suspend access to your download. If you have a genuine issue, we would rather fix it directly.
      </p>

      <p>
        Read the <Link href="/terms">terms of service</Link> and the <Link href="/disclaimer">disclaimer</Link>.
      </p>
    </LegalShell>
  );
}
