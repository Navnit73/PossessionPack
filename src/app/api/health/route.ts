import { NextResponse } from "next/server";
import { usingMongo } from "@/lib/store";
import { dodoConfigured, dodoEnvironment, mockPayments } from "@/lib/payments/dodo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: usingMongo() ? "mongodb" : "memory",
    payments: mockPayments() ? "mock" : dodoConfigured() ? "dodo" : "unconfigured",
    dodoConfigured: dodoConfigured(),
    dodoEnvironment: dodoEnvironment(),
    time: new Date().toISOString(),
  });
}
