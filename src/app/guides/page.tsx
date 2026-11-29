import Link from "next/link";
import { Breadcrumbs } from "@/components/content";
import { Card, Pill } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema } from "@/lib/seo";
import { guides } from "@/content/guides";
import { IconArrowRight, IconClock } from "@/components/icons";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Landlord guides — Section 8, Form 4A and RRA",
  description: "Plain-English guides for England landlords: Section 8 notices, rent arrears evidence, Form 4A rent increases and the Renters' Rights Act 2026.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
        ])}
      />
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Guides" }]} />
          <div className="max-w-3xl">
            <Pill tone="dark">Free guides</Pill>
            <h1 className="display mt-5 text-[clamp(2.3rem,5vw,4rem)] text-forest">
              Straight answers for England landlords.
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">
              The 2026 rules changed the forms, the notice periods and the evidence. These guides explain what matters,
              cite the primary sources, and link to the tools when you are ready.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-5 md:grid-cols-2">
          {guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="group">
              <Card className="flex h-full flex-col p-6 transition group-hover:bg-paper-deep">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={guide.category === "Section 8" ? "dark" : guide.category === "Rent increases" ? "green" : "amber"}>
                    {guide.category}
                  </Pill>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                    <IconClock className="h-3.5 w-3.5" /> {guide.readTime}
                  </span>
                </div>
                <h2 className="display mt-3 text-2xl text-ink group-hover:text-forest">{guide.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{guide.description}</p>
                <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-forest">
                  Read the guide <IconArrowRight className="h-4 w-4" />
                </p>
              </Card>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-muted">
          All guides are general information for England, not legal advice. They are reviewed against GOV.UK,
          legislation.gov.uk and the NRLA. See our{" "}
          <Link href="/editorial-policy" className="font-semibold text-forest underline">
            editorial policy
          </Link>
          .
        </p>
      </section>
    </>
  );
}
