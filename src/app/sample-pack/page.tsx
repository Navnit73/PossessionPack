import Link from "next/link";
import { Breadcrumbs, Faq } from "@/components/content";
import { ButtonLink, Card, Pill, SectionHeading } from "@/components/ui";
import { CtaBand } from "@/components/marketing";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo";
import { buildMetadata } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconDownload, IconFile } from "@/components/icons";

export const metadata = buildMetadata({
  title: "Free Section 8 sample pack — see the PDF first",
  description:
    "Download the full Section 8 pack, watermarked, for a generic example case: case summary, Form 3A completion sheet with the official ground wording, validity checklist, arrears schedule, service record and next steps.",
  path: "/sample-pack",
});

const faqs = [
  {
    question: "Is the sample a valid Section 8 notice?",
    answer:
      "No. It is watermarked and uses a generic example. It must not be served. The sample shows the structure of the pack; the paid pack uses your facts and you copy the final wording onto the current Form 3A from GOV.UK.",
  },
  {
    question: "Does the sample include a Form 3A PDF?",
    answer:
      "The sample shows the completion sheet, not a facsimile of the prescribed form. You complete the official Form 3A from GOV.UK using the facts and dates in the pack.",
  },
  {
    question: "Do I need to give an email address?",
    answer: "No. The sample PDF downloads directly, with no signup and no email capture.",
  },
  {
    question: "Is the paid pack different?",
    answer:
      "Yes. The paid pack uses your property, tenancy and case facts, calculates your notice period and earliest court date, and includes the validity checklist, arrears schedule and certificate of service.",
  },
];

const pages = [
  ["01", "Case summary", "Key dates, the parties, the grounds and how the question 2.1 date is worked out."],
  ["02", "Form 3A completion sheet", "Questions 1.1 to 5.7 in order, with the official GOV.UK legal wording for each ground."],
  ["03", "Validity and compliance checklist", "Readiness score; deposit, Breathing Space, EPC, gas, EICR, licensing and Information Sheet checks."],
  ["04", "Evidence and service record", "Evidence by ground, an arrears schedule with your rent dates, and a service record."],
  ["05", "Next steps and sources", "Your timeline, applying to court (N5, N119), and the official sources."],
];

export default function SamplePackPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Sample pack", path: "/sample-pack" },
          ]),
          serviceSchema({
            name: "Section 8 Notice Pack",
            description:
              "A guided Section 8 preparation pack for England landlords, with a Form 3A completion sheet, validity check and certificate of service.",
            path: "/sample-pack",
            price: 3900,
          }),
          faqSchema(faqs),
        ]}
      />

      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Sample pack" }]} />
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="flex flex-wrap gap-2">
                <Pill tone="dark">Free sample</Pill>
                <Pill tone="amber">Watermarked · not for service</Pill>
              </div>
              <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
                See the pack before you pay.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink/75">
                The complete Section 8 pack, watermarked, for a generic example case. It is the same file a paying
                customer gets, so you can see exactly what you are buying.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a href="/possessionpack-sample.pdf" download className="btn btn-accent">
                  <IconDownload className="h-4 w-4" />
                  Download the sample PDF
                </a>
                <ButtonLink href="/build/section-8" variant="primary">
                  Build my pack — £39
                  <IconArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
              <p className="mt-4 text-xs font-semibold text-muted">
                PDF · 14 pages · No email required · Generic example
              </p>
            </div>

            <Card className="overflow-hidden p-0">
              <div className="flex items-center justify-between gap-3 bg-forest px-5 py-4 text-white">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">Sample preview</p>
                  <p className="display mt-1 text-xl">Section 8 pack</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white/70">
                  SAMPLE
                </span>
              </div>
              <div className="space-y-3 p-5">
                {[
                  ["Case summary", "Parties, property, tenancy, rent"],
                  ["Form 3A, question by question", "1.1 to 5.7, in the form's order"],
                  ["Official ground wording", "Ready to copy into question 4.2"],
                  ["Validity checklist", "Deposit, certificates, service"],
                ].map(([title, detail]) => (
                  <div key={title} className="flex items-start gap-3 rounded-xl bg-paper px-3 py-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-[10px] font-extrabold text-forest">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink">{title}</span>
                      <span className="block text-xs text-muted">{detail}</span>
                    </span>
                  </div>
                ))}
                <p className="pt-1 text-center text-[11px] font-semibold text-muted">
                  Watermarked sample · not a valid notice
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <SectionHeading
          eyebrow="Inside the sample"
          title="The whole pack, with a generic example case."
          intro="The sample is not a teaser. It is the actual pack layout with a generic case, so you can check the level of detail before buying."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {pages.map(([number, title, body]) => (
            <div key={number} className="rounded-2xl bg-surface p-5">
              <div className="flex items-start gap-4">
                <span className="display text-3xl text-forest">{number}</span>
                <div>
                  <h2 className="display text-2xl text-ink">{title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="/possessionpack-sample.pdf" download className="btn btn-outline">
            <IconFile className="h-4 w-4" />
            Download the sample PDF
          </a>
          <Link href="/pricing" className="btn btn-ghost">
            Compare the packs
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="bg-paper-deep">
        <div className="container-page py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <SectionHeading
                eyebrow="What the full pack adds"
                title="Your facts, your dates, your evidence."
                intro="The sample shows the structure. The paid pack does the case-specific work."
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Your property, tenants and tenancy dates",
                "Ground eligibility and the longest notice period",
                "The earliest date you can apply to court",
                "Deposit, EPC, gas, EICR and licensing checks",
                "A rent arrears schedule for Grounds 8, 10 and 11",
                "A certificate of service and evidence checklist",
              ].map((item) => (
                <div key={item} className="flex gap-2.5 rounded-xl bg-surface p-4 text-sm leading-snug text-ink/85">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <SectionHeading eyebrow="Sample FAQ" title="Before you download." />
        <div className="mt-7">
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        title="Check the case. Then build the pack."
        body="The sample shows the structure. The free checker tells you whether your case is ready, and the £39 pack prepares the facts and evidence."
        primaryHref="/section-8-notice/validity"
        primaryLabel="Run the free checker"
        secondaryHref="/build/section-8"
        secondaryLabel="Build the £39 pack"
      />
    </>
  );
}
