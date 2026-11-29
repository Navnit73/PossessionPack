import DodoPayments from "dodopayments";
import type { Currency } from "dodopayments/resources/misc";
import type { Payment } from "dodopayments/resources/payments";
import type { CheckoutSessionStatus } from "dodopayments/resources/checkout-sessions";
import type { UnwrapWebhookEvent } from "dodopayments/resources/webhooks/webhooks";
import type { ProductId } from "@/lib/products";

export type DodoEnvironment = "test_mode" | "live_mode";

export type DodoCheckoutSession = {
  sessionId: string;
  checkoutUrl: string;
};

export type DodoWebhookHeaders = {
  "webhook-id": string;
  "webhook-signature": string;
  "webhook-timestamp": string;
};

export function dodoEnvironment(): DodoEnvironment {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live_mode" : "test_mode";
}

export function getDodoProductId(product: ProductId): string {
  if (product === "section8") {
    return (process.env.DODO_PRODUCT_SECTION8 || "").trim();
  }
  return (process.env.DODO_PRODUCT_RENT_INCREASE || "").trim();
}

export function dodoConfigured(product?: ProductId): boolean {
  if (!process.env.DODO_PAYMENTS_API_KEY?.trim()) return false;
  if (product) return Boolean(getDodoProductId(product));
  return Boolean(getDodoProductId("section8") && getDodoProductId("rentIncrease"));
}

export function mockPayments(): boolean {
  // Mock payments must be explicitly enabled and are intended for local
  // development only. Never enable ALLOW_MOCK_PAYMENTS in production.
  return process.env.PAYMENTS_MODE === "mock" && process.env.ALLOW_MOCK_PAYMENTS === "true";
}

export function paymentCurrency(): Currency {
  return ((process.env.DODO_PAYMENTS_CURRENCY || "GBP").toUpperCase() || "GBP") as Currency;
}

let cachedClient: { cacheKey: string; client: DodoPayments } | null = null;

function getClient(): DodoPayments {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Dodo Payments API key is not configured");
  }
  const env = dodoEnvironment();
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY?.trim() || null;
  const cacheKey = `${env}:${apiKey}:${webhookKey ?? ""}`;
  if (!cachedClient || cachedClient.cacheKey !== cacheKey) {
    cachedClient = {
      cacheKey,
      client: new DodoPayments({
        bearerToken: apiKey,
        environment: env,
        webhookKey,
      }),
    };
  }
  return cachedClient.client;
}

export async function createDodoCheckoutSession(input: {
  orderId: string;
  product: ProductId;
  email: string;
  customerName?: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<DodoCheckoutSession> {
  const productId = getDodoProductId(input.product);
  if (!productId) {
    throw new Error(`Dodo product ID is not configured for ${input.product}`);
  }

  const client = getClient();
  const session = await client.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: {
      email: input.email,
      ...(input.customerName ? { name: input.customerName } : {}),
    },
    billing_address: {
      country: "GB",
    },
    billing_currency: paymentCurrency(),
    return_url: input.returnUrl,
    cancel_url: input.cancelUrl,
    feature_flags: {
      redirect_immediately: true,
    },
    metadata: {
      internalOrderId: input.orderId,
      product: input.product,
    },
  });

  if (!session.checkout_url) {
    throw new Error("Dodo Payments did not return a checkout URL");
  }

  return {
    sessionId: session.session_id,
    checkoutUrl: session.checkout_url,
  };
}

export async function retrieveDodoPayment(paymentId: string): Promise<Payment> {
  const client = getClient();
  return client.payments.retrieve(paymentId);
}

export async function retrieveDodoCheckoutSession(sessionId: string): Promise<CheckoutSessionStatus> {
  const client = getClient();
  return client.checkoutSessions.retrieve(sessionId);
}

export function unwrapDodoWebhook(
  rawBody: string,
  headers: Partial<DodoWebhookHeaders>,
): UnwrapWebhookEvent | null {
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY?.trim();
  if (!secret) return null;
  if (!headers["webhook-id"] || !headers["webhook-signature"] || !headers["webhook-timestamp"]) {
    return null;
  }

  try {
    const verifier = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY?.trim() || "webhook-verifier",
      environment: dodoEnvironment(),
      webhookKey: secret,
    });
    return verifier.webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": headers["webhook-id"],
        "webhook-signature": headers["webhook-signature"],
        "webhook-timestamp": headers["webhook-timestamp"],
      },
      key: secret,
    });
  } catch {
    return null;
  }
}
