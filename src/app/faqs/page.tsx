import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Pill, SectionHeading } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "FAQs — Section 8, Form 4A, payments and downloads",
  description:
    "Answers to the common questions about PossessionPack: what the packs do, Section 8 and Form 4A rules, payments, downloads, refunds and legal advice.",
  path: "/faqs",
});

const groups = [
  {
    title: "The product",
    items: [
      {
        question: "What is PossessionPack?",
        answer:
          "A document preparation service for England landlords. You answer guided questions and get a PDF pack with a case summary, a completion sheet for Form 3A or Form 4A, a validity or eligibility check, a certificate of service and next steps.",
      },
      {
        question: "Is this legal advice?",
        answer:
          "No. We prepare documents and check the answers you give. We are not a law firm and do not provide legal advice. For a contested case or unusual facts, instruct a housing solicitor.",
      },
      {
        question: "Does it work in Scotland, Wales or Northern Ireland?",
        answer:
          "No. The product is England only. Those countries have separate tenancy law, notices and processes.",
      },
      {
        question: "Do I still need the official Form 3A or Form 4A?",
        answer:
          "Yes. The pack prepares the facts, dates and particulars and shows you where each block goes. You copy the final wording onto the current prescribed form from GOV.UK before serving.",
      },
      {
        question: "Can I see the pack before paying?",
        answer:
          "Yes. Download the free watermarked sample from the sample pack page. It uses a generic example so you can check the structure.",
      },
    ],
  },
  {
    title: "Section 8 and Form 3A",
    items: [
      {
        question: "How much notice does a Section 8 notice need?",
        answer:
          "It depends on the ground. Grounds 1, 1A, 2, 4A, 6 and 6B need four months; Grounds 7 and 9 need two months; Grounds 8, 10 and 11 need four weeks; Grounds 12, 13, 15 and 17 need two weeks; with Ground 7A or 14 you can apply to court immediately. If you use more than one ground, the longest period applies, unless Ground 7A or 14 is included.",
      },
      {
        question: "What is the Ground 8 threshold?",
        answer:
          "At least three months' rent for a monthly tenancy, or 13 weeks' rent for a weekly or fortnightly tenancy. The arrears must be at that level when the notice is served and again at the hearing.",
      },
      {
        question: "Can a missing deposit protection invalidate the notice?",
        answer:
          "A court will not normally make a possession order if the deposit requirements have not been met. There are limited exceptions. Take advice if the deposit was never protected.",
      },
      {
        question: "How long is a Section 8 notice valid?",
        answer:
          "You can use it to apply to court for up to 12 months from service. If you miss that window, serve a fresh notice.",
      },
      {
        question: "Do I need to serve every tenant?",
        answer:
          "Yes. Serve every tenant named on the tenancy agreement individually. Serving only one joint tenant is a common reason a notice is challenged.",
      },
      {
        question: "What if the notice is invalid?",
        answer:
          "The claim can be delayed or struck out, and you may need to serve a fresh notice and restart the clock. The free checker flags the common blockers before you serve.",
      },
    ],
  },
  {
    title: "Form 4A and rent increases",
    items: [
      {
        question: "How much notice do I need to increase rent?",
        answer:
          "At least two months. The notice period runs from service, not from the date on the form. Check deemed service if you post it.",
      },
      {
        question: "Can I increase rent in the first year?",
        answer:
          "No. The first increase cannot start until 52 weeks after the tenancy began. Later increases need 52 weeks (sometimes 53) since the last increase. The new rent must also start on a rent day, at the beginning of a tenancy period.",
      },
      {
        question: "Can I increase rent more than once a year?",
        answer:
          "No. Under Section 13 each increase must start at least 52 weeks after the previous one (53 weeks in some cases, see Note A3 on Form 4A). A notice proposing an earlier date is invalid.",
      },
      {
        question: "Can the tenant challenge the increase?",
        answer:
          "Yes. The tenant can refer the rent to the First-tier Tribunal before the proposed start date. The tribunal decides the open-market rent, but the tenant never has to pay more than the rent you proposed, and the new rent does not apply until the tribunal decides.",
      },
    ],
  },
  {
    title: "Payment, downloads and refunds",
    items: [
      {
        question: "How much do the packs cost?",
        answer:
          "The Section 8 pack is £39 and the Form 4A pack is £29. Both are one-off purchases with no subscription.",
      },
      {
        question: "How do I get the pack after paying?",
        answer:
          "You are taken to a download page with a ZIP and individual PDFs. The link is valid for 30 days. If Resend is configured, we also email the link.",
      },
      {
        question: "What if I lose the download link?",
        answer:
          "Use the order lookup page with the email used at checkout and the LP- order reference. If the link has expired, contact us.",
      },
      {
        question: "Can I get a refund?",
        answer:
          "The pack is digital content delivered immediately, so you agree to waive the 14-day cancellation right once the download starts. We still refund duplicate charges, failed downloads and corrupted files. See the refund policy.",
      },
      {
        question: "Do you store my card details?",
        answer:
          "No. Card payments are processed by Dodo Payments. We receive a payment identifier and verified webhook confirmation, not your card number.",
      },
      {
        question: "Do I need an account?",
        answer:
          "No. Checkout is guest checkout. You can find a paid order with the email and order reference.",
      },
    ],
  },
  {
    title: "Legal and data",
    items: [
      {
        question: "Can PossessionPack represent me in court?",
        answer:
          "No. We do not provide representation or legal advice. If the tenant has legal representation or the case is contested, instruct a housing solicitor.",
      },
      {
        question: "Where is my data stored?",
        answer:
          "Order and case data are stored in MongoDB Atlas. Payments are processed by Dodo Payments. See the privacy and security pages for retention and subprocessors.",
      },
      {
        question: "Do you use my case data for marketing?",
        answer:
          "No. We use your email for the receipt and download link, and for occasional updates only if you opt in. We do not sell data.",
      },
    ],
  },
];

const allFaqs = groups.flatMap((group) => group.items);

export default function FaqsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faqs" },
          ]),
          faqSchema(allFaqs),
        ]}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "FAQs" }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">FAQs</Pill>
              <Pill tone="amber">England only</Pill>
            </div>
            <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
              Straight answers, before you buy.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              The questions landlords ask about the packs, the 2026 forms, payments and the limits of a document
              preparation service. If your question is not here,{" "}
              <Link href="/contact" className="font-semibold text-forest underline">
                contact us
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl bg-surface p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">On this page</p>
              <ul className="mt-3 space-y-1.5">
                {groups.map((group, index) => (
                  <li key={group.title}>
                    <a href={`#group-${index + 1}`} className="block py-1 text-sm font-semibold text-forest hover:underline">
                      {group.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className="space-y-10">
            {groups.map((group, index) => (
              <section key={group.title} id={`group-${index + 1}`} className="scroll-mt-28">
                <SectionHeading title={group.title} />
                <div className="mt-5">
                  <Faq items={group.items} />
                </div>
              </section>
            ))}

            <div className="rounded-2xl bg-paper-deep p-6">
              <h2 className="display text-2xl text-ink">Still stuck?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Email us with your order reference. We cannot give legal advice, but we can fix a download, a duplicate
                charge or a factual error.
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <ButtonLink href="/contact" variant="primary">
                  Contact support
                </ButtonLink>
                <ButtonLink href="/order/lookup" variant="outline">
                  Find my order
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CtaBand
        title="Check the case before you buy."
        body="The free checker takes about two minutes and uses the same rules as the paid pack. If the case is ready, the pack prepares the facts and evidence."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/pricing"
        secondaryLabel="Compare the packs"
      />
    </>
  );
}
