import { NextResponse } from "next/server";
import { z } from "zod";
import { getOrderByAccessToken } from "@/lib/store";
import { fulfilOrder } from "@/lib/fulfilment";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  orderId: z.string().min(4).max(40),
  accessToken: z.string().min(16).max(120),
});

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`retry-docs:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 422 });

  const order = await getOrderByAccessToken(parsed.data.orderId, parsed.data.accessToken);
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "Paid order not found." }, { status: 404 });
  }
  if (order.documentsStatus === "ready") {
    return NextResponse.json({ downloadToken: order.downloadToken, documentsStatus: "ready" });
  }

  try {
    await fulfilOrder(order);
    return NextResponse.json({ downloadToken: order.downloadToken, documentsStatus: "ready" });
  } catch (error) {
    console.error("Retry generation failed", error);
    return NextResponse.json({ error: "Could not generate the pack. Contact support." }, { status: 500 });
  }
}
