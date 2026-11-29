import { NextResponse } from "next/server";
import { mockPaymentSchema } from "@/lib/validation";
import { getOrderByAccessToken, markPaid } from "@/lib/store";
import { mockPayments } from "@/lib/payments/dodo";
import { fulfilOrder } from "@/lib/fulfilment";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!mockPayments()) {
    return NextResponse.json({ error: "Test payments are disabled." }, { status: 404 });
  }

  const ip = clientIp(request);
  const limit = rateLimit(`mock-pay:${ip}`, 30, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = mockPaymentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 422 });

  const order = await getOrderByAccessToken(parsed.data.orderId, parsed.data.accessToken);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const paid = await markPaid({
    orderId: order.orderId,
    providerPaymentId: `mock_${Date.now()}`,
    provider: "mock",
  });
  if (!paid) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  try {
    await fulfilOrder(paid.order);
  } catch (error) {
    console.error("Mock pack generation failed", error);
    return NextResponse.json({ downloadToken: paid.order.downloadToken, documentsStatus: "failed" });
  }

  return NextResponse.json({ downloadToken: paid.order.downloadToken, documentsStatus: "ready" });
}
