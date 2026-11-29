import { NextResponse } from "next/server";
import { usingMongo } from "@/lib/store";
import { mockPayments, razorpayConfigured } from "@/lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: usingMongo() ? "mongodb" : "memory",
    payments: mockPayments() ? "mock" : razorpayConfigured() ? "razorpay" : "unconfigured",
    razorpayConfigured: razorpayConfigured(),
    time: new Date().toISOString(),
  });
}
