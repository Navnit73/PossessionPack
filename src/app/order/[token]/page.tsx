import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByDownloadToken } from "@/lib/store";
import { getProduct, formatPrice } from "@/lib/products";
import { formatDate } from "@/lib/utils";
import { Card, ButtonLink, Pill, Alert } from "@/components/ui";
import { RetryGeneration } from "@/components/retry-generation";
import { ClearDraft } from "@/components/clear-draft";
import { IconCheck, IconDownload, IconFile, IconShield } from "@/components/icons";

export const metadata: Metadata = {
  title: "Your pack",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ retry?: string }>;
};

export default async function OrderPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { retry } = await searchParams;
  const order = await getOrderByDownloadToken(token);
  if (!order || order.status !== "paid") notFound();

  const product = getProduct(order.product);
  const expired = Boolean(order.downloadExpiresAt && new Date(order.downloadExpiresAt).getTime() < Date.now());
  const ready = order.documentsStatus === "ready" && order.documents.length > 0;
  const files = order.documents.filter((doc) => doc.contentType === "application/pdf");
  const zip = order.documents.find((doc) => doc.contentType === "application/zip");

  return (
    <section className="container-page py-8 sm:py-12">
      <ClearDraft product={order.product} />
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Payment complete</p>
            <h1 className="display mt-1 text-3xl text-ink sm:text-4xl">
              {expired ? "This download link has expired." : ready ? "Your pack is ready." : "Generating your pack."}
            </h1>
          </div>
          <Pill tone="green">Order {order.orderId}</Pill>
        </div>

        <Card className="mt-6 overflow-hidden p-0">
          <div className="bg-forest p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-lime">{product.shortName}</p>
                <p className="display mt-1 text-2xl">{product.name}</p>
                <p className="mt-1 text-sm text-white/70">
                  Paid {formatPrice(order.amount)} · {formatDate(order.paidAt ?? order.createdAt)}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3 text-xs text-white/80">
                <p className="font-bold text-white">Download valid for 30 days</p>
                <p className="mt-1">Until {formatDate(order.downloadExpiresAt)}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {expired ? (
              <Alert tone="warn" title="Download window ended">
                Download links stay active for 30 days. Email{" "}
                <Link href="/contact" className="font-semibold underline">
                  support
                </Link>{" "}
                with order reference <strong>{order.orderId}</strong> and we will restore access.
              </Alert>
            ) : !ready ? (
              <div>
                <Alert tone="warn" title="The pack is still being generated">
                  Your payment is confirmed. Generate the pack now, or refresh this page in a moment. If it still fails,
                  email us with order {order.orderId}.
                </Alert>
                <div className="mt-4">
                  <RetryGeneration orderId={order.orderId} accessToken={order.accessToken} />
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 sm:flex-row">
                  {zip ? (
                    <a href={`/api/downloads/${token}`} className="btn btn-accent flex-1">
                      <IconDownload className="h-4 w-4" />
                      Download the full ZIP
                    </a>
                  ) : null}
                  <ButtonLink
                    href={order.product === "section8" ? "/guides/section-8-validity-checklist" : "/guides/rent-increase-rules-2026"}
                    variant="outline"
                    className="flex-1"
                  >
                    {order.product === "section8" ? "Read the validity checklist" : "Read the rent increase guide"}
                  </ButtonLink>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Individual PDFs</p>
                  <div className="mt-3 space-y-2">
                    {files.map((file) => (
                      <a
                        key={file.name}
                        href={`/api/downloads/${token}/${encodeURIComponent(file.name)}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-3 text-sm transition hover:bg-paper-deep"
                      >
                        <span className="flex items-center gap-2 font-semibold text-ink">
                          <IconFile className="h-4 w-4 text-forest" />
                          {file.name.replace(/^\d+-/, "").replace(/\.pdf$/, "").replace(/-/g, " ")}
                        </span>
                        <IconDownload className="h-4 w-4 text-forest" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-muted">
                  <p className="font-bold text-ink">What to do next</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>Open the case summary first.</li>
                    <li>Download the current Form 3A or Form 4A from GOV.UK.</li>
                    <li>Copy the facts, dates and particulars from the completion sheet.</li>
                    <li>Copy the statutory ground wording from the official legal-wording document.</li>
                    <li>Serve every tenant, complete the certificate of service and keep the evidence.</li>
                  </ol>
                </div>
              </>
            )}

            {retry === "1" && !ready ? (
              <p className="mt-3 text-xs text-muted">Retry requested. Generate the pack above.</p>
            ) : null}

            <div className="mt-6 flex items-start gap-2 rounded-xl bg-paper-deep p-3 text-[11px] leading-relaxed text-muted">
              <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <span>
                This pack is a document preparation aid, not legal advice. England only. Check the current prescribed form
                before serving. Questions:{" "}
                <Link href="/contact" className="font-semibold text-forest underline">
                  contact us
                </Link>
                .
              </span>
            </div>
          </div>
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <p className="inline-flex items-center gap-1">
            <IconCheck className="h-4 w-4 text-success" /> Payment confirmed
          </p>
          <Link href="/order/lookup" className="font-semibold text-forest underline">
            Lost the link? Find your order
          </Link>
        </div>
      </div>
    </section>
  );
}
