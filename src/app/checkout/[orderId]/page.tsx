import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getOrderByAccessToken } from "@/lib/store";
import { getProduct, formatPrice } from "@/lib/products";
import { formatDate } from "@/lib/utils";
import { formatMoney, type Section8Case, type Section8Result } from "@/lib/legal/section8";
import type { RentIncreaseCase, RentIncreaseResult } from "@/lib/legal/rent-increase";
import { DodoCheckout } from "@/components/dodo-checkout";
import { dodoConfigured, mockPayments } from "@/lib/payments/dodo";
import { Alert, Card, Pill } from "@/components/ui";
import { IconCheck, IconLock, IconShield } from "@/components/icons";

export const metadata: Metadata = {
  title: "Secure checkout",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{
    t?: string;
    returned?: string;
    cancelled?: string;
    payment_id?: string;
    status?: string;
  }>;
};

export default async function CheckoutPage({ params, searchParams }: PageProps) {
  const { orderId } = await params;
  const { t, returned, cancelled, payment_id, status } = await searchParams;
  if (!t) notFound();

  const order = await getOrderByAccessToken(orderId, t);
  if (!order) notFound();
  if (order.status === "paid") redirect(`/order/${order.downloadToken}`);

  // Handle both standard "&payment_id=..." and naive "?payment_id=..." return URL appends
  let parsedPaymentId = payment_id;
  let parsedStatus = status;
  if (!parsedPaymentId && returned && returned.includes("?")) {
    const extra = new URLSearchParams(returned.slice(returned.indexOf("?") + 1));
    parsedPaymentId = extra.get("payment_id") ?? undefined;
    parsedStatus = parsedStatus ?? extra.get("status") ?? undefined;
  }
  const hasReturned = Boolean(returned?.startsWith("1") || parsedPaymentId);
  const wasCancelled = Boolean(cancelled?.startsWith("1"));

  const product = getProduct(order.product);
  const mock = mockPayments();
  const paymentsConfigured = mock || dodoConfigured(order.product);
  const isSection8 = order.product === "section8";
  const editHref = isSection8 ? "/build/section-8" : "/build/rent-increase";
  const section8 = isSection8 ? (order.caseData as Section8Case) : null;
  const section8Result = isSection8 ? (order.calculation as Section8Result) : null;
  const rent = !isSection8 ? (order.caseData as RentIncreaseCase) : null;
  const rentResult = !isSection8 ? (order.calculation as RentIncreaseResult) : null;

  return (
    <section className="container-page py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Secure checkout</p>
          <h1 className="display mt-1 text-3xl text-ink">Review and pay</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link href={editHref} className="text-xs font-extrabold text-forest underline underline-offset-4">
            ← Edit answers
          </Link>
          <Pill tone="green">Order {order.orderId}</Pill>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">{product.shortName}</p>
                <h2 className="display mt-1 text-2xl text-ink">{product.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{product.description}</p>
              </div>
              <p className="display text-3xl text-forest">{formatPrice(product.price)}</p>
            </div>

            <div className="mt-5 grid gap-3 rounded-2xl bg-paper p-4 text-sm sm:grid-cols-2">
              <p><span className="text-muted">Property:</span> <strong>{section8?.propertyAddress ?? rent?.propertyAddress}, {section8?.postcode ?? rent?.postcode}</strong></p>
              <p><span className="text-muted">Tenant(s):</span> <strong>{(section8?.tenantNames ?? rent?.tenantNames ?? []).filter(Boolean).join(", ")}</strong></p>
              {isSection8 && section8Result ? (
                <>
                  <p><span className="text-muted">Ground(s):</span> <strong>{section8Result.selectedGrounds.map((g) => g.id).join(", ")}</strong></p>
                  <p><span className="text-muted">Notice:</span> <strong>{section8Result.noticeLabel}</strong></p>
                  <p><span className="text-muted">Earliest court:</span> <strong>{formatDate(section8Result.earliestCourtDate)}</strong></p>
                  <p><span className="text-muted">Readiness:</span> <strong>{section8Result.readinessScore}/100</strong></p>
                </>
              ) : null}
              {!isSection8 && rentResult && rent ? (
                <>
                  <p><span className="text-muted">Current rent:</span> <strong>{formatMoney(rent.currentRent)}</strong></p>
                  <p><span className="text-muted">Proposed rent:</span> <strong>{formatMoney(rent.proposedRent)}</strong></p>
                  <p><span className="text-muted">Earliest start:</span> <strong>{formatDate(rentResult.earliestStartDate)}</strong></p>
                  <p><span className="text-muted">Readiness:</span> <strong>{rentResult.readinessScore}/100</strong></p>
                </>
              ) : null}
            </div>

            {isSection8 && section8Result && section8Result.blockers.length > 0 ? (
              <div className="mt-4 rounded-xl  bg-[#fdedeb] p-4 text-sm text-[#7a1c13]">
                <strong>{section8Result.blockers.length} blocker(s) recorded.</strong> You can still buy the pack, but fix
                these before serving: {section8Result.blockers.map((issue) => issue.title).join(" · ")}.
              </div>
            ) : null}
            {!isSection8 && rentResult && rentResult.blockers.length > 0 ? (
              <div className="mt-4 rounded-xl  bg-[#fdedeb] p-4 text-sm text-[#7a1c13]">
                <strong>{rentResult.blockers.length} blocker(s) recorded.</strong> You can still buy the pack, but fix
                these before serving: {rentResult.blockers.map((issue) => issue.title).join(" · ")}.
              </div>
            ) : null}
          </Card>

          <Card className="p-6">
            <h2 className="display text-2xl text-ink">What you get</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {product.includes.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-ink/85">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl bg-paper p-4 text-sm leading-relaxed text-muted">
              <strong className="text-ink">After payment:</strong> you get an instant download page with a ZIP and
              individual PDFs. The link stays valid for 30 days. The pack is a preparation aid, not legal advice, and it
              does not replace the official Form 3A or Form 4A.
            </div>
          </Card>
        </div>

        <Card className="p-6 lg:sticky lg:top-28">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Total</p>
              <p className="display text-4xl text-forest">{formatPrice(order.amount)}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted">
              <IconLock className="h-4 w-4 text-forest" /> Secure
            </span>
          </div>
          <div className="mt-3 space-y-1 text-xs text-muted">
            <p>One-off payment. No subscription.</p>
            <p>VAT included where applicable.</p>
          </div>
          {!paymentsConfigured ? (
            <Alert tone="danger" title="Payments are not configured" className="mt-4">
              The payment provider is not available. Please contact support with order {order.orderId} and do not
              attempt to pay again until we confirm.
            </Alert>
          ) : null}
          <div className="mt-5">
            <DodoCheckout
              orderId={order.orderId}
              accessToken={order.accessToken}
              amount={order.amount}
              currency={order.currency}
              mock={mock}
              disabled={!paymentsConfigured}
              returned={hasReturned}
              cancelled={wasCancelled}
              returnPaymentId={parsedPaymentId}
              returnStatus={parsedStatus}
            />
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-paper p-3 text-[11px] leading-relaxed text-muted">
            <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
            <span>
              Document preparation only. Not legal advice. England only. Read the{" "}
              <Link href="/refunds" className="font-semibold text-forest underline">
                refund policy
              </Link>{" "}
              before paying.
            </span>
          </div>
        </Card>
      </div>
    </section>
  );
}
