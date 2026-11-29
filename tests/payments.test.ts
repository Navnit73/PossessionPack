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
