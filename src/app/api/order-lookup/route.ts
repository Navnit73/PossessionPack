import { NextResponse } from "next/server";
import { lookupSchema } from "@/lib/validation";
import { findOrderByEmailAndRef } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`lookup:${ip}`, 8, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter the email used at checkout and the order reference." }, { status: 422 });
  }

  const order = await findOrderByEmailAndRef(parsed.data.email, parsed.data.orderRef);
  if (!order) {
    return NextResponse.json(
      { error: "No paid order matched those details. Check the email and the LP- reference." },
      { status: 404 },
    );
  }

  return NextResponse.json({ downloadToken: order.downloadToken });
}
