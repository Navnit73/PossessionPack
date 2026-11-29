import crypto from "node:crypto";
import Razorpay from "razorpay";
import { timingSafeEqual } from "@/lib/tokens";

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  status: string;
};

export function razorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function mockPayments(): boolean {
  // Mock payments must be explicitly enabled and are intended for local
  // development only. Never enable ALLOW_MOCK_PAYMENTS in production.
  return process.env.PAYMENTS_MODE === "mock" && process.env.ALLOW_MOCK_PAYMENTS === "true";
}

export function publicRazorpayKey(): string {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "";
}

export function paymentCurrency(): string {
  return (process.env.RAZORPAY_CURRENCY || "GBP").toUpperCase();
}

let client: Razorpay | null = null;

function getClient(): Razorpay {
  if (!razorpayConfigured()) {
    throw new Error("Razorpay is not configured");
  }
  if (!client) {
    client = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID as string,
      key_secret: process.env.RAZORPAY_KEY_SECRET as string,
    });
  }
  return client;
}

export async function createRazorpayOrder(input: {
  amount: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrder> {
  const razorpay = getClient();
  const order = await razorpay.orders.create({
    amount: input.amount,
    currency: paymentCurrency(),
    receipt: input.receipt,
    notes: input.notes,
  });
  return order as unknown as RazorpayOrder;
}

export function verifyRazorpaySignature(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  return timingSafeEqual(expected, input.signature);
}

export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return timingSafeEqual(expected, signature);
}
