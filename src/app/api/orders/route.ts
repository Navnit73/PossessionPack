import { NextResponse } from "next/server";
import { createOrderSchema, fieldErrors, rentIncreaseCaseSchema, section8CaseSchema } from "@/lib/validation";
import { calculateSection8 } from "@/lib/legal/section8";
import { calculateRentIncrease } from "@/lib/legal/rent-increase";
import { createOrder } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`orders:${ip}`, 30, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the form fields.", fieldErrors: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const input = parsed.data;

  if (input.product === "section8") {
    const caseParsed = section8CaseSchema.safeParse(input.caseData);
    if (!caseParsed.success) {
      return NextResponse.json(
        { error: "Check the Section 8 fields.", fieldErrors: fieldErrors(caseParsed.error) },
        { status: 422 },
      );
    }
    if (!caseParsed.data.propertyInEngland) {
      return NextResponse.json(
        {
          error: "This product only covers property in England.",
          fieldErrors: { propertyInEngland: "This product only covers property in England." },
        },
        { status: 422 },
      );
    }
    const calculation = calculateSection8(caseParsed.data);
    const order = await createOrder({
      product: "section8",
      email: input.email,
      caseData: caseParsed.data,
      calculation,
      marketingOptIn: input.marketingOptIn,
      ip,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });
    return NextResponse.json({ orderId: order.orderId, accessToken: order.accessToken }, { status: 201 });
  }

  const caseParsed = rentIncreaseCaseSchema.safeParse(input.caseData);
  if (!caseParsed.success) {
    return NextResponse.json(
      { error: "Check the rent increase fields.", fieldErrors: fieldErrors(caseParsed.error) },
      { status: 422 },
    );
  }
  if (!caseParsed.data.propertyInEngland) {
    return NextResponse.json({ error: "This product only covers property in England." }, { status: 422 });
  }
  const calculation = calculateRentIncrease(caseParsed.data);
  const order = await createOrder({
    product: "rentIncrease",
    email: input.email,
    caseData: caseParsed.data,
    calculation,
    marketingOptIn: input.marketingOptIn,
    ip,
    userAgent: request.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ orderId: order.orderId, accessToken: order.accessToken }, { status: 201 });
}
