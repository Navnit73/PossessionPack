import Link from "next/link";
import { LegalShell } from "@/components/legal-shell";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Disclaimer — not legal advice",
  description: "PossessionPack is a document preparation service, not legal advice. England only. Read the limits before you use a pack.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <LegalShell
      title="Disclaimer"
      intro="PossessionPack prepares documents. It is not a law firm and does not provide legal advice."
      breadcrumb="Disclaimer"
      path="/disclaimer"
    >
      <h2>Not legal advice</h2>
      <p>
        The content on this site and the packs we sell are general information and document preparation aids. They are
        not legal advice, and they do not create a solicitor-client relationship. If you need advice about your
        circumstances, instruct a housing solicitor.
      </p>

      <h2>No guarantee of a court outcome</h2>
      <p>
        We do not guarantee that a notice is valid, that a court will accept it, or that you will obtain possession.
        Possession claims depend on the facts, the evidence, the tenant&apos;s defence and the judge&apos;s decision. An
        automated check cannot predict the outcome.
      </p>

      <h2>England only</h2>
      <p>
        The product is for assured tenancies in England. Wales, Scotland and Northern Ireland have separate law,
        notices and processes. Do not use an English notice outside England.
      </p>

      <h2>Check the current form</h2>
      <p>
        The prescribed forms and the law can change. The pack records the rules version and the review date. Before you
        serve anything, download the current Form 3A or Form 4A from GOV.UK and check it against the pack.
      </p>

      <h2>Illegal eviction</h2>
      <p>
        Do not change the locks, remove belongings, cut off utilities or harass a tenant to make them leave. Doing so
        can be a criminal offence. Use the court process.
      </p>

      <h2>Third-party links</h2>
      <p>
        We link to GOV.UK, legislation.gov.uk, the NRLA and other sources. We do not control those sites and are not
        responsible for their content. Links are provided for reference, not as an endorsement.
      </p>

      <p>
        Read the <Link href="/terms">terms of service</Link> and the{" "}
        <Link href="/editorial-policy">editorial policy</Link> for more detail.
      </p>
    </LegalShell>
  );
}
