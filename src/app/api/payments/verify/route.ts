import { NextResponse } from "next/server";
import { verifyPaymentSchema } from "@/lib/validation";
import { getOrderByAccessToken, markPaid } from "@/lib/store";
import { dodoConfigured, getDodoProductId, retrieveDodoCheckoutSession, retrieveDodoPayment } from "@/lib/payments/dodo";
import { fulfilOrder } from "@/lib/fulfilment";
import { sendReceipt } from "@/lib/email";
import { getProduct, formatPrice } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PENDING_STATUSES = new Set([
  "processing",
  "requires_customer_action",
  "requires_merchant_action",
  "requires_payment_method",
  "requires_confirmation",
  "requires_capture",
]);

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`pay-verify:${ip}`, 60, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = verifyPaymentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid verification request." }, { status: 422 });

  const order = await getOrderByAccessToken(parsed.data.orderId, parsed.data.accessToken);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (order.status === "paid") {
    try {
      await fulfilOrder(order);
    } catch (error) {
      console.error("Pack generation failed on paid order", error);
      return NextResponse.json({ status: "succeeded", downloadToken: order.downloadToken, documentsStatus: "failed" });
    }
    return NextResponse.json({ status: "succeeded", downloadToken: order.downloadToken, documentsStatus: "ready" });
  }

  if (order.status === "refunded") {
    return NextResponse.json({ error: "This order has been refunded." }, { status: 400 });
  }

  if (!dodoConfigured(order.product)) {
    return NextResponse.json({ error: "Payment provider is not configured." }, { status: 400 });
  }

  let verifiedPaymentId: string | null = null;
  let paymentStatus: string | null | undefined = null;

  try {
    if (parsed.data.paymentId) {
      const payment = await retrieveDodoPayment(parsed.data.paymentId);
      const metaOrderId = payment.metadata?.internalOrderId;
      const matchesMeta = metaOrderId === order.orderId;
      const matchesSession = Boolean(
        order.providerOrderId && payment.checkout_session_id && payment.checkout_session_id === order.providerOrderId,
      );
      if (!matchesMeta && !matchesSession) {
        return NextResponse.json({ error: "Payment does not match this order." }, { status: 400 });
      }
      const expectedProductId = getDodoProductId(order.product);
      if (
        expectedProductId &&
        Array.isArray(payment.product_cart) &&
        payment.product_cart.length > 0 &&
        !payment.product_cart.some((item) => item.product_id === expectedProductId)
      ) {
        return NextResponse.json({ error: "Payment product does not match this order." }, { status: 400 });
      }
      verifiedPaymentId = payment.payment_id;
      paymentStatus = payment.status;
    } else if (order.providerOrderId) {
      const session = await retrieveDodoCheckoutSession(order.providerOrderId);
      verifiedPaymentId = session.payment_id ?? order.providerOrderId;
      paymentStatus = session.payment_status;
    } else {
      return NextResponse.json({ error: "No payment session found for this order." }, { status: 400 });
    }
  } catch (error) {
    console.error("Dodo payment verification failed", error);
    return NextResponse.json({ error: "Could not verify payment with Dodo Payments. Please try again." }, { status: 502 });
  }

  if (!paymentStatus || PENDING_STATUSES.has(paymentStatus)) {
    return NextResponse.json({ status: "processing" }, { status: 202 });
  }

  if (paymentStatus !== "succeeded" || !verifiedPaymentId) {
    return NextResponse.json(
      {
        status: paymentStatus,
        error: "Payment was not completed. Your order is still saved so you can try again.",
      },
      { status: 402 },
    );
  }

  const paid = await markPaid({
    orderId: order.orderId,
    providerPaymentId: verifiedPaymentId,
    provider: "dodo",
  });
  if (!paid) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  try {
    await fulfilOrder(paid.order);
  } catch (error) {
    console.error("Pack generation failed", error);
    return NextResponse.json({
      status: "succeeded",
      downloadToken: paid.order.downloadToken,
      documentsStatus: "failed",
    });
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

  return NextResponse.json({
    status: "succeeded",
    downloadToken: paid.order.downloadToken,
    documentsStatus: "ready",
  });
}
