import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { getOrderByProviderOrderId, markPaid } from "@/lib/store";
import { fulfilOrder } from "@/lib/fulfilment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type WebhookPayload = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; status?: string } };
    order?: { entity?: { id?: string; status?: string } };
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(raw) as WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const payment = payload.payload?.payment?.entity;
  const orderEntity = payload.payload?.order?.entity;
  const providerOrderId = payment?.order_id ?? orderEntity?.id;
  const paymentId = payment?.id ?? `webhook_${Date.now()}`;

  if (!providerOrderId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const order = await getOrderByProviderOrderId(providerOrderId);
  if (!order) {
    console.warn("Webhook for unknown order", providerOrderId);
    return NextResponse.json({ ok: true, ignored: true });
  }

  const paid = await markPaid({
    orderId: order.orderId,
    providerPaymentId: paymentId,
    provider: "razorpay",
  });
  if (paid) {
    try {
      await fulfilOrder(paid);
    } catch (error) {
      console.error("Webhook pack generation failed", error);
    }
  }

  return NextResponse.json({ ok: true });
}
