import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByAccessToken, markPaid, setProviderOrderId } from "@/lib/store";
import { createDodoCheckoutSession, dodoConfigured, mockPayments, retrieveDodoCheckoutSession } from "@/lib/payments/dodo";
import { fulfilOrder } from "@/lib/fulfilment";
import { sendReceipt } from "@/lib/email";
import { formatPrice, getProduct } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  orderId: z.string().min(4).max(40),
  accessToken: z.string().min(16).max(120),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`pay-create:${ip}`, 30, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment request." }, { status: 422 });

  const order = await getOrderByAccessToken(parsed.data.orderId, parsed.data.accessToken);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status === "paid") {
    return NextResponse.json({ alreadyPaid: true, downloadToken: order.downloadToken });
  }
  if (order.status === "refunded") {
    return NextResponse.json({ error: "This order has been refunded. Start a new order to continue." }, { status: 400 });
  }

  if (mockPayments() || !dodoConfigured(order.product)) {
    return NextResponse.json(
      { error: "The payment provider is not configured. Please contact support." },
      { status: 400 },
    );
  }

  // Prevent double-charging if a previous checkout session for this order already succeeded
  if (order.providerOrderId) {
    try {
      const existingSession = await retrieveDodoCheckoutSession(order.providerOrderId);
      if (existingSession.payment_status === "succeeded") {
        const paid = await markPaid({
          orderId: order.orderId,
          providerPaymentId: existingSession.payment_id ?? order.providerOrderId,
          provider: "dodo",
        });
        if (paid) {
          try {
            await fulfilOrder(paid.order);
          } catch (error) {
            console.error("Pack generation failed on existing paid session", error);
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
          return NextResponse.json({ alreadyPaid: true, downloadToken: paid.order.downloadToken });
        }
      }
    } catch {
      // Previous session may have expired; continue to create a fresh checkout session
    }
  }

  const landlordName =
    typeof (order.caseData as { landlordName?: unknown } | null)?.landlordName === "string"
      ? (order.caseData as { landlordName: string }).landlordName.trim()
      : undefined;

  const checkoutPath = `/checkout/${encodeURIComponent(order.orderId)}?t=${encodeURIComponent(order.accessToken)}`;
  try {
    const session = await createDodoCheckoutSession({
      orderId: order.orderId,
      product: order.product,
      email: order.email,
      customerName: landlordName,
      returnUrl: absoluteUrl(`${checkoutPath}&returned=1`),
      cancelUrl: absoluteUrl(`${checkoutPath}&cancelled=1`),
    });
    await setProviderOrderId(order.orderId, session.sessionId);
    return NextResponse.json({
      checkoutUrl: session.checkoutUrl,
      sessionId: session.sessionId,
      orderId: order.orderId,
    });
  } catch (error) {
    console.error("Dodo checkout session creation failed", error);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
}
