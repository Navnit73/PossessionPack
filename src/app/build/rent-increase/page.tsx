import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/content";
import { RentIncreaseWizard } from "@/components/rent-increase-wizard";

export const metadata: Metadata = {
  title: "Build your Form 4A pack",
  description: "Guided rent increase preparation pack for England landlords.",
  robots: { index: false, follow: false },
};

export default function BuildRentIncreasePage() {
  return (
    <section className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Rent increase", href: "/rent-increase-notice" }, { label: "Build your pack" }]} />
      <RentIncreaseWizard />
    </section>
  );
}
