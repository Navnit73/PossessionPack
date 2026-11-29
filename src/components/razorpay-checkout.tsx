"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { Alert } from "@/components/ui";
import { IconLock } from "@/components/icons";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type Props = {
  orderId: string;
  accessToken: string;
  amount: number;
  currency: string;
  productName: string;
  description: string;
  email: string;
  keyId: string;
  mock: boolean;
  disabled?: boolean;
};

function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayCheckout(props: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function go(token: string, documentsStatus?: string) {
    const suffix = documentsStatus === "failed" ? "?retry=1" : "";
    router.push(`/order/${token}${suffix}`);
  }

  async function payMock() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: props.orderId, accessToken: props.accessToken }),
      });
      const data = (await res.json()) as { downloadToken?: string; documentsStatus?: string; error?: string };
      if (!res.ok || !data.downloadToken) {
        setError(data.error || "The test payment could not be completed.");
        return;
      }
      go(data.downloadToken, data.documentsStatus);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function payRazorpay() {
    setBusy(true);
    setError(null);
    try {
      const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!loaded || !window.Razorpay) {
        setError("Could not load the secure payment window. Check your connection and try again.");
        return;
      }

      const res = await fetch("/api/payments/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: props.orderId, accessToken: props.accessToken }),
      });
      const data = (await res.json()) as {
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.razorpayOrderId) {
        setError(data.error || "Could not start the payment.");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId || props.keyId,
        amount: data.amount ?? props.amount,
        currency: data.currency ?? props.currency,
        name: "PossessionPack",
        description: props.description,
        order_id: data.razorpayOrderId,
        prefill: { email: data.email || props.email },
        notes: { orderId: props.orderId },
        theme: { color: "#143d2e" },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setError("Payment window closed. Your order is still reserved.");
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verify = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: props.orderId,
                accessToken: props.accessToken,
                ...response,
              }),
            });
            const verified = (await verify.json()) as {
              downloadToken?: string;
              documentsStatus?: string;
              error?: string;
            };
            if (!verify.ok || !verified.downloadToken) {
              setError(verified.error || "Payment could not be verified. Contact support with your order reference.");
              return;
            }
            go(verified.downloadToken, verified.documentsStatus);
          } catch {
            setError("Payment verification failed. Contact support with your order reference.");
          }
        },
      });
      setBusy(false);
      rzp.open();
    } catch {
      setError("Could not open the payment window. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      {props.mock ? (
        <Alert tone="warn" title="Test mode" className="mb-4">
          Razorpay is not configured. This button simulates a successful payment and generates the pack, so you can test
          the full flow locally.
        </Alert>
      ) : null}
      <Button
        onClick={props.mock ? payMock : payRazorpay}
        variant="accent"
        className="w-full"
        disabled={busy || props.disabled}
      >
        <IconLock className="h-4 w-4" />
        {busy ? "Preparing payment…" : props.mock ? "Simulate payment and generate pack" : `Pay ${(props.amount / 100).toFixed(2)} ${props.currency}`}
      </Button>
      {error ? (
        <Alert tone="danger" title="Payment problem" className="mt-4">
          {error}
        </Alert>
      ) : null}
      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        Payments are processed by Razorpay. We never see or store your card details. By paying you agree to the{" "}
        <a href="/terms" className="underline">
          terms
        </a>{" "}
        and the immediate download.
      </p>
    </div>
  );
}
