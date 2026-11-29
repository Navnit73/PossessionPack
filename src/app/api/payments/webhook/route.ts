import { NextResponse } from "next/server";
import { unwrapDodoWebhook } from "@/lib/payments/dodo";
import {
  getOrderByOrderId,
  getOrderByProviderOrderId,
  getOrderByProviderPaymentId,
  markPaid,
  markRefunded,
} from "@/lib/store";
import { fulfilOrder } from "@/lib/fulfilment";
import { sendReceipt } from "@/lib/email";
import { formatPrice, getProduct } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const raw = await request.text();
  const event = unwrapDodoWebhook(raw, {
    "webhook-id": request.headers.get("webhook-id") ?? undefined,
    "webhook-signature": request.headers.get("webhook-signature") ?? undefined,
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? undefined,
  });

  if (!event) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "refund.succeeded") {
    const refundPaymentId = event.data.payment_id;
    const refundedOrder = refundPaymentId ? await getOrderByProviderPaymentId(refundPaymentId) : null;
    if (refundedOrder) {
      await markRefunded(refundedOrder.orderId);
    }
    return NextResponse.json({ ok: true });
  }

  if (event.type !== "payment.succeeded") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const payment = event.data;
  const rawOrderId = payment.metadata?.internalOrderId;
  const internalOrderId = typeof rawOrderId === "string" ? rawOrderId : undefined;
  const sessionId = payment.checkout_session_id ?? undefined;

  const order =
    (internalOrderId ? await getOrderByOrderId(internalOrderId) : null) ??
    (sessionId ? await getOrderByProviderOrderId(sessionId) : null);

  if (!order) {
    console.warn("Dodo webhook for unknown order", { internalOrderId, sessionId, paymentId: payment.payment_id });
    return NextResponse.json({ ok: true, ignored: true });
  }

  const paid = await markPaid({
    orderId: order.orderId,
    providerPaymentId: payment.payment_id,
    provider: "dodo",
  });

  if (paid) {
    try {
      await fulfilOrder(paid.order);
    } catch (error) {
      console.error("Webhook pack generation failed", error);
    }

    if (paid.justPaid) {
      const product = getProduct(paid.order.product);
      void sendReceipt({
        to: paid.order.email,
        orderId: paid.order.orderId,
        productName: product.name,
        amount: formatPrice(paid.order.amount),
        downloadUrl: absoluteUrl(`/order/${paid.order.downloadToken}`),
      });
    }
  }

  return NextResponse.json({ ok: true });
}
