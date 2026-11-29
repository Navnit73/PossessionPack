import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Faq } from "@/components/content";
import { Alert, ButtonLink, Card, Pill } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/seo";
import { guideBySlug, guides } from "@/content/guides";
import { IconArrowRight, IconClock, IconInfo } from "@/components/icons";
import { formatDate } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug.get(slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = guideBySlug.get(slug);
  if (!guide) notFound();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
          articleSchema({
            headline: guide.title,
            description: guide.description,
            path: `/guides/${guide.slug}`,
            datePublished: guide.published,
            dateModified: guide.updated,
          }),
          faqSchema(guide.faqs),
        ]}
      />

      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Guides", href: "/guides" }, { label: guide.category }]} />
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={guide.category === "Section 8" ? "dark" : guide.category === "Rent increases" ? "green" : "amber"}>
                {guide.category}
              </Pill>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                <IconClock className="h-3.5 w-3.5" /> {guide.readTime}
              </span>
              <span className="text-[11px] font-semibold text-muted">Reviewed {formatDate(guide.updated)}</span>
            </div>
            <h1 className="display mt-4 text-[clamp(2.2rem,5vw,3.8rem)] text-forest">{guide.h1}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">{guide.intro[0]}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-bold text-ink">PossessionPack editorial team</span>
              <span aria-hidden="true">·</span>
              <Link href="/editorial-policy" className="underline underline-offset-4 hover:text-forest">
                How we research
              </Link>
              <span aria-hidden="true">·</span>
              <span>England only</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <article className="prose-pack min-w-0">
            {guide.intro.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            {guide.sections.map((section, index) => (
              <section key={section.heading} id={`section-${index + 1}`}>
                <h2>{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets ? (
                  <ul>
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
                {section.table ? (
                  <div className="not-prose my-5 overflow-x-auto rounded-2xl bg-surface" tabIndex={0} role="region" aria-label="Scrollable table">
                    <table className="w-full min-w-[560px] border-collapse text-sm">
                      <thead>
                        <tr className="bg-paper-deep text-left text-[11px] uppercase tracking-wider text-muted">
                          {section.table.headers.map((header) => (
                            <th key={header} className="px-4 py-3">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.join("|")} className="border-t border-line align-top">
                            {row.map((cell, cellIndex) => (
                              <td key={`${cellIndex}-${cell}`} className={`px-4 py-3 ${cellIndex === 0 ? "font-semibold text-ink" : "text-muted"}`}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {section.callout ? (
                  <Alert tone={section.callout.tone ?? "info"} title={section.callout.title}>
                    {section.callout.body}
                  </Alert>
                ) : null}
              </section>
            ))}

            <div className="not-prose mt-10 rounded-2xl bg-[#fff7e2] p-5 text-sm leading-relaxed text-[#5c4300]">
              <IconInfo className="mb-2 h-5 w-5" />
              <strong>General information, not legal advice.</strong> The law can change. Check the current prescribed
              forms on GOV.UK and take advice from a housing solicitor for contested or unusual cases.
            </div>
          </article>

          <aside className="space-y-4 lg:sticky lg:top-28">
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Next step</p>
              <h2 className="display mt-1 text-2xl text-ink">Check the case free</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                See the blockers, the notice period and the earliest court date before you pay.
              </p>
              <ButtonLink href="/section-8-notice/validity" variant="primary" className="mt-4 w-full">
                Run the checker
                <IconArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Related guides</p>
              <div className="mt-3 space-y-2 text-sm font-semibold text-forest">
                {guide.related.map((item) => (
                  <Link key={item.href} href={item.href} className="block hover:underline">
                    {item.label} →
                  </Link>
                ))}
              </div>
            </Card>
            <div className="rounded-2xl bg-surface p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">In this guide</p>
              <ol className="mt-3 space-y-1.5 text-xs text-muted">
                {guide.sections.map((section, index) => (
                  <li key={section.heading}>
                    <a href={`#section-${index + 1}`} className="block py-1 hover:text-forest">
                      {index + 1}. {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {guide.faqs.length > 0 ? (
          <div className="mt-12 max-w-3xl">
            <h2 className="display text-3xl text-ink">Frequently asked</h2>
            <div className="mt-6">
              <Faq items={guide.faqs} />
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
