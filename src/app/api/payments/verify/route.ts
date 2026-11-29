import { NextResponse } from "next/server";
import { verifyPaymentSchema } from "@/lib/validation";
import { getOrderByAccessToken, markPaid } from "@/lib/store";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import { fulfilOrder } from "@/lib/fulfilment";
import { sendReceipt } from "@/lib/email";
import { getProduct, formatPrice } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  if (order.providerOrderId && order.providerOrderId !== parsed.data.razorpay_order_id) {
    return NextResponse.json({ error: "Payment does not match this order." }, { status: 400 });
  }

  const valid = verifyRazorpaySignature({
    razorpayOrderId: parsed.data.razorpay_order_id,
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    signature: parsed.data.razorpay_signature,
  });
  if (!valid) {
    return NextResponse.json({ error: "Payment signature could not be verified." }, { status: 400 });
  }

  const paid = await markPaid({
    orderId: order.orderId,
    providerPaymentId: parsed.data.razorpay_payment_id,
    provider: "razorpay",
  });
  if (!paid) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  try {
    await fulfilOrder(paid);
  } catch (error) {
    console.error("Pack generation failed", error);
    return NextResponse.json({ downloadToken: paid.downloadToken, documentsStatus: "failed" });
  }

  const product = getProduct(paid.product);
  void sendReceipt({
    to: paid.email,
    orderId: paid.orderId,
    productName: product.name,
    amount: formatPrice(paid.amount),
    downloadUrl: absoluteUrl(`/order/${paid.downloadToken}`),
  });

  return NextResponse.json({ downloadToken: paid.downloadToken, documentsStatus: "ready" });
}
