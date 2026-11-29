import crypto from "node:crypto";
import { describe, expect, it, beforeEach } from "vitest";

const RAW_SECRET = Buffer.from("dodo_test_webhook_secret_32bytes");
const WEBHOOK_KEY = `whsec_${RAW_SECRET.toString("base64")}`;

function signStandardWebhook(msgId: string, timestamp: string, payload: string): string {
  const sig = crypto
    .createHmac("sha256", RAW_SECRET)
    .update(`${msgId}.${timestamp}.${payload}`)
    .digest("base64");
  return `v1,${sig}`;
}

beforeEach(() => {
  process.env.DODO_PAYMENTS_WEBHOOK_KEY = WEBHOOK_KEY;
  process.env.DODO_PAYMENTS_API_KEY = "dodo_test_key";
  process.env.DODO_PRODUCT_SECTION8 = "pdt_section8_test";
  process.env.DODO_PRODUCT_RENT_INCREASE = "pdt_rent_test";
  process.env.DODO_PAYMENTS_ENVIRONMENT = "test_mode";
});

describe("Dodo Payments configuration & webhooks", () => {
  it("verifies a valid Standard Webhooks signature and unwraps payment.succeeded", async () => {
    const { unwrapDodoWebhook } = await import("@/lib/payments/dodo");
    const msgId = "msg_test_123";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const body = JSON.stringify({
      business_id: "bus_123",
      type: "payment.succeeded",
      timestamp: new Date().toISOString(),
      data: {
        payment_id: "pay_test_123",
        status: "succeeded",
        metadata: { internalOrderId: "PP-TEST01", product: "section8" },
      },
    });
    const signature = signStandardWebhook(msgId, timestamp, body);

    const event = unwrapDodoWebhook(body, {
      "webhook-id": msgId,
      "webhook-timestamp": timestamp,
      "webhook-signature": signature,
    });

    expect(event).not.toBeNull();
    expect(event?.type).toBe("payment.succeeded");
    if (event?.type === "payment.succeeded") {
      expect(event.data.payment_id).toBe("pay_test_123");
      expect(event.data.metadata?.internalOrderId).toBe("PP-TEST01");
    }
  });

  it("rejects invalid signatures, tampered bodies, and missing headers", async () => {
    const { unwrapDodoWebhook } = await import("@/lib/payments/dodo");
    const msgId = "msg_test_456";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const body = JSON.stringify({ type: "payment.succeeded", data: { payment_id: "pay_1" } });
    const validSig = signStandardWebhook(msgId, timestamp, body);

    expect(
      unwrapDodoWebhook(body, {
        "webhook-id": msgId,
        "webhook-timestamp": timestamp,
        "webhook-signature": "v1,invalidbase64signature==",
      }),
    ).toBeNull();

    expect(
      unwrapDodoWebhook(`${body} `, {
        "webhook-id": msgId,
        "webhook-timestamp": timestamp,
        "webhook-signature": validSig,
      }),
    ).toBeNull();

    expect(unwrapDodoWebhook(body, { "webhook-id": msgId })).toBeNull();
  });

  it("checks API key and per-product configuration", async () => {
    const { dodoConfigured, dodoEnvironment } = await import("@/lib/payments/dodo");
    expect(dodoConfigured()).toBe(true);
    expect(dodoConfigured("section8")).toBe(true);
    expect(dodoConfigured("rentIncrease")).toBe(true);
    expect(dodoEnvironment()).toBe("test_mode");

    process.env.DODO_PRODUCT_RENT_INCREASE = "";
    expect(dodoConfigured()).toBe(false);
    expect(dodoConfigured("section8")).toBe(true);
    expect(dodoConfigured("rentIncrease")).toBe(false);

    process.env.DODO_PAYMENTS_ENVIRONMENT = "live_mode";
    expect(dodoEnvironment()).toBe("live_mode");
  });
});

describe("Payment store, downloads & validation safety", () => {
  it("converts Buffer, Uint8Array, and Mongoose BSON Binary to exact Uint8Array bytes", async () => {
    const { default: mongoose } = await import("mongoose");
    const { toUint8Array } = await import("@/lib/utils");

    const raw = Buffer.from("%PDF-1.7 sample content");
    const bsonBin = new mongoose.mongo.BSON.Binary(raw);

    expect(Buffer.from(toUint8Array(raw)).toString()).toBe("%PDF-1.7 sample content");
    expect(Buffer.from(toUint8Array(new Uint8Array(raw))).toString()).toBe("%PDF-1.7 sample content");
    expect(Buffer.from(toUint8Array(bsonBin)).toString()).toBe("%PDF-1.7 sample content");
    expect(toUint8Array(bsonBin).byteLength).toBe(raw.length);
  });

  it("validates emails strictly and rejects malformed strings", async () => {
    const { isValidEmail } = await import("@/lib/utils");
    expect(isValidEmail("landlord@possessionpac.uk")).toBe(true);
    expect(isValidEmail("alex+test@sub.example.co.uk")).toBe(true);
    expect(isValidEmail("@.")).toBe(false);
    expect(isValidEmail("alex@bad")).toBe(false);
    expect(isValidEmail("not-an-email")).toBe(false);
  });

  it("marks orders paid idempotently and refuses to re-mark refunded orders as paid", async () => {
    const prevMongo = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;
    try {
      const { createOrder, markPaid, markRefunded, getOrderByOrderId } = await import("@/lib/store");
      const order = await createOrder({
        product: "section8",
        email: "buyer@example.com",
        caseData: {},
        calculation: {},
        marketingOptIn: false,
      });

      const first = await markPaid({ orderId: order.orderId, providerPaymentId: "pay_1", provider: "dodo" });
      expect(first?.justPaid).toBe(true);
      expect(first?.order.status).toBe("paid");

      const duplicate = await markPaid({ orderId: order.orderId, providerPaymentId: "pay_1", provider: "dodo" });
      expect(duplicate?.justPaid).toBe(false);

      await markRefunded(order.orderId);
      const afterRefund = await markPaid({ orderId: order.orderId, providerPaymentId: "pay_1", provider: "dodo" });
      expect(afterRefund?.justPaid).toBe(false);
      expect(afterRefund?.order.status).toBe("refunded");
      expect((await getOrderByOrderId(order.orderId))?.status).toBe("refunded");
    } finally {
      if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    }
  });
});
