import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByAccessToken, setProviderOrderId } from "@/lib/store";
import { createDodoCheckoutSession, dodoConfigured, mockPayments } from "@/lib/payments/dodo";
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

  if (mockPayments() || !dodoConfigured(order.product)) {
    return NextResponse.json(
      { error: "The payment provider is not configured. Please contact support." },
      { status: 400 },
    );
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
