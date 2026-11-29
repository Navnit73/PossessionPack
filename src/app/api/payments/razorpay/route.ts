import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByAccessToken, setProviderOrderId } from "@/lib/store";
import { getProduct } from "@/lib/products";
import { createRazorpayOrder, mockPayments, publicRazorpayKey } from "@/lib/payments/razorpay";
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

  if (mockPayments()) {
    return NextResponse.json(
      { error: "The payment provider is not configured. Please contact support." },
      { status: 400 },
    );
  }

  const product = getProduct(order.product);
  try {
    const razorpayOrder = await createRazorpayOrder({
      amount: order.amount,
      receipt: order.orderId,
      notes: {
        internalOrderId: order.orderId,
        product: order.product,
        email: order.email,
      },
    });
    await setProviderOrderId(order.orderId, razorpayOrder.id);
    return NextResponse.json({
      keyId: publicRazorpayKey(),
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "PossessionPack",
      description: product.checkoutDescription,
      email: order.email,
      orderId: order.orderId,
    });
  } catch (error) {
    console.error("Razorpay order creation failed", error);
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
}
