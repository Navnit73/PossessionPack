import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { Section8Checker } from "@/components/section8-checker";
import { ButtonLink, Pill } from "@/components/ui";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconInfo } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Section 8 notice validity checker (England, 2026)",
  description: "Check a Section 8 notice in two minutes. Deposit, EPC, gas, EICR, licensing, Information Sheet, ground eligibility, arrears threshold and service. Free, no signup.",
  path: "/section-8-notice/validity",
});

const faqs = [
  {
    question: "Is the checker really free?",
    answer:
      "Yes. You can see the readiness score, blockers and warnings without paying or creating an account. The paid pack adds the completion sheet, evidence pack, certificate of service and PDF download.",
  },
  {
    question: "Does a green result mean the notice is valid?",
    answer:
      "No. The checker reflects the answers you give and the rules reviewed on 29 November 2026. It does not review your documents or guarantee a court outcome. Always check the current Form 3A and take advice for contested cases.",
  },
  {
    question: "Do you store my answers?",
    answer:
      "No, unless you ask us to email the checklist. The checker runs in your browser. If you enter an email, we store the email and the result summary so we can send the checklist.",
  },
  {
    question: "What is a blocker?",
    answer:
      "A blocker is an answer that could invalidate the notice or prevent a possession order, such as an unprotected deposit, a ground used in the first 12 months, or Ground 8 below the three-month threshold.",
  },
];

export default function ValidityCheckerPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Section 8 notice", path: "/section-8-notice" },
            { name: "Validity checker", path: "/section-8-notice/validity" },
          ]),
          faqSchema(faqs),
        ]}
      />

      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Section 8 notice", href: "/section-8-notice" }, { label: "Validity checker" }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap gap-2">
              <Pill tone="dark">Free tool</Pill>
              <Pill tone="green">No signup</Pill>
              <Pill tone="amber">England only</Pill>
            </div>
            <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
              Check your Section 8 notice before you serve it.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              Most invalid notices fail on the same handful of points: the deposit, the ground, the notice period, the
              arrears threshold, or service. Answer 12 questions and see the blockers in about two minutes.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="h-4 w-4 text-forest" /> 12-point check
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="h-4 w-4 text-forest" /> No card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconInfo className="h-4 w-4 text-forest" /> Not legal advice
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <Section8Checker />
      </section>

      <section className="bg-paper-deep">
        <div className="container-page py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            <article className="prose-pack min-w-0 max-w-none">
              <h2>What the checker looks at</h2>
              <p>
                The checker runs the same rules as the paid pack. It checks the tenancy type, the ground, the first 12
                months, the notice period, the Ground 8 threshold, the deposit, the EPC, gas safety, the EICR, licensing,
                the Renters&apos; Rights Act Information Sheet, the written statement, retaliatory eviction and service.
              </p>
              <h2>What it cannot do</h2>
              <p>
                It cannot read your tenancy agreement, your bank statements or your evidence. It cannot tell you whether
                a judge will accept the ground. It is a preparation check, not a legal opinion. If a blocker appears, fix
                it or take advice before serving.
              </p>
              <h2>If the case is ready</h2>
              <p>
                The £39 Section 8 pack turns the answers into a field-by-field Form 3A completion sheet, a notice-period
                calculation, a validity checklist, a rent arrears schedule, a certificate of service and a next-steps
                guide. It is a one-off price, not a subscription.
              </p>
              <div className="not-prose mt-6 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/build/section-8" variant="primary">
                  Build my Section 8 pack — £39
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/guides/section-8-validity-checklist" variant="outline">
                  Read the 12-point checklist
                </ButtonLink>
              </div>
            </article>
            <aside className="space-y-4">
              <div className="rounded-2xl bg-surface p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Before you start</p>
                <ul className="mt-3 space-y-2 text-sm text-ink/80">
                  <li>Tenancy start date</li>
                  <li>Rent and payment frequency</li>
                  <li>Which ground you are considering</li>
                  <li>Deposit, EPC, gas, EICR and licensing status</li>
                  <li>Date you served, or will serve</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-surface p-5 text-sm leading-relaxed text-muted">
                <strong className="text-ink">England only.</strong> Wales and Scotland have separate notices and rules.
                This checker does not cover them.
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <h2 className="display text-3xl text-ink">Checker FAQ</h2>
        <div className="mt-6">
          <Faq items={faqs} />
        </div>
        <p className="mt-6 text-xs text-muted">
          Read the full source list in our{" "}
          <Link href="/editorial-policy" className="font-semibold text-forest underline">
            editorial policy
          </Link>
          .
        </p>
      </section>
    </>
  );
}
