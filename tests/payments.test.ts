import crypto from "node:crypto";
import { describe, expect, it, beforeAll } from "vitest";

beforeAll(() => {
  process.env.RAZORPAY_KEY_SECRET = "test_secret";
  process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook";
});

describe("Razorpay signatures", () => {
  it("accepts a valid payment signature", async () => {
    const { verifyRazorpaySignature } = await import("@/lib/payments/razorpay");
    const orderId = "order_test";
    const paymentId = "pay_test";
    const signature = crypto.createHmac("sha256", "test_secret").update(`${orderId}|${paymentId}`).digest("hex");
    expect(verifyRazorpaySignature({ razorpayOrderId: orderId, razorpayPaymentId: paymentId, signature })).toBe(true);
    expect(verifyRazorpaySignature({ razorpayOrderId: orderId, razorpayPaymentId: paymentId, signature: "bad" })).toBe(false);
  });

  it("accepts a valid webhook signature", async () => {
    const { verifyWebhookSignature } = await import("@/lib/payments/razorpay");
    const body = JSON.stringify({ event: "payment.captured" });
    const signature = crypto.createHmac("sha256", "test_webhook").update(body).digest("hex");
    expect(verifyWebhookSignature(body, signature)).toBe(true);
    expect(verifyWebhookSignature(body, "bad")).toBe(false);
  });
});
