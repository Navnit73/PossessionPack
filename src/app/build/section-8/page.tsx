import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/content";
import { Section8Wizard } from "@/components/section8-wizard";

export const metadata: Metadata = {
  title: "Build your Section 8 pack",
  description: "Guided Section 8 preparation pack for England landlords.",
  robots: { index: false, follow: false },
};

export default function BuildSection8Page() {
  return (
    <section className="container-page py-5 sm:py-7">
      <Breadcrumbs
        className="mb-4"
        items={[{ label: "Section 8 notice", href: "/section-8-notice" }, { label: "Build your pack" }]}
      />
      <Section8Wizard />
    </section>
  );
}
