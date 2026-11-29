import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/content";
import { Pill } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbSchema } from "@/lib/seo";

export function LegalShell({
  title,
  intro,
  updated = "2026-11-29",
  breadcrumb,
  path,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  breadcrumb: string;
  path?: string;
  children: ReactNode;
}) {
  return (
    <>
      {path ? (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: breadcrumb, path },
          ])}
        />
      ) : null}
      <section className="bg-paper">
        <div className="container-page py-10 sm:py-14">
          <Breadcrumbs items={[{ label: breadcrumb }]} />
          <div className="max-w-3xl">
            <Pill tone="dark">England only</Pill>
            <h1 className="display mt-4 text-[clamp(2.2rem,5vw,3.6rem)] text-forest">{title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-ink/75">{intro}</p>
            <p className="mt-4 text-xs font-semibold text-muted">Last updated {formatDate(updated)}</p>
          </div>
        </div>
      </section>
      <div className="container-page py-12 sm:py-16">
        <article className="prose-pack max-w-3xl">{children}</article>
      </div>
    </>
  );
}
