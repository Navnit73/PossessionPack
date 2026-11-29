import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { OrderLookupForm } from "@/components/order-lookup-form";
import { Breadcrumbs } from "@/components/content";

export const metadata: Metadata = {
  title: "Find your pack",
  robots: { index: false, follow: false },
};

export default function OrderLookupPage() {
  return (
    <section className="container-page py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <Breadcrumbs items={[{ label: "Find your pack" }]} />
        <Card className="p-6 sm:p-8">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Order lookup</p>
          <h1 className="display mt-2 text-3xl text-ink">Find your download</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Enter the email used at checkout and the order reference from your receipt. We will take you to the download
            page if the order is paid.
          </p>
          <div className="mt-6">
            <OrderLookupForm />
          </div>
        </Card>
        <p className="mt-4 text-center text-xs text-muted">
          The download link is valid for 30 days. If it has expired, contact us with the order reference.
        </p>
      </div>
    </section>
  );
}
