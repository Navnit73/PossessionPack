"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";
import { IconLock } from "@/components/icons";
import { formatPrice } from "@/lib/products";

type Props = {
  orderId: string;
  accessToken: string;
  amount: number;
  currency: string;
  mock: boolean;
  disabled?: boolean;
  returned?: boolean;
  cancelled?: boolean;
  returnPaymentId?: string;
  returnStatus?: string;
};

export function DodoCheckout(props: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(Boolean(props.returned && !props.cancelled));
  const [error, setError] = useState<string | null>(
    props.cancelled ? "Checkout was cancelled. Your order is still saved so you can try again below." : null,
  );
  const verifiedOnce = useRef(false);

  function go(token: string, documentsStatus?: string) {
    const suffix = documentsStatus === "failed" ? "?retry=1" : "";
    router.push(`/order/${token}${suffix}`);
  }

  useEffect(() => {
    if (!props.returned || props.cancelled || props.mock || verifiedOnce.current) return;
    verifiedOnce.current = true;

    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const maxAttempts = 10;

    async function verifyReturn(attempt: number) {
      if (!active) return;
      setVerifying(true);
      setError(null);
      try {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: props.orderId,
            accessToken: props.accessToken,
            ...(props.returnPaymentId ? { paymentId: props.returnPaymentId } : {}),
          }),
        });
        const data = (await res.json()) as {
          status?: string;
          downloadToken?: string;
          documentsStatus?: string;
          error?: string;
        };
        if (!active) return;

        if (res.ok && data.downloadToken) {
          go(data.downloadToken, data.documentsStatus);
          return;
        }

        if (res.status === 202 && attempt < maxAttempts) {
          timer = setTimeout(() => {
            void verifyReturn(attempt + 1);
          }, 2000);
          return;
        }

        setVerifying(false);
        if (res.status === 202) {
          setError(
            "Your payment is still being confirmed by Dodo Payments. Refresh this page in a moment or check your email for your download link.",
          );
        } else {
          setError(data.error || "Payment could not be verified. Your order is still saved—please try again or contact support.");
        }
      } catch {
        if (!active) return;
        setVerifying(false);
        setError("Could not confirm your payment right now. Refresh this page or contact support with your order reference.");
      }
    }

    void verifyReturn(1);
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [props.accessToken, props.cancelled, props.mock, props.orderId, props.returnPaymentId, props.returned]);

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

  async function payDodo() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/dodo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: props.orderId, accessToken: props.accessToken }),
      });
      const data = (await res.json()) as {
        alreadyPaid?: boolean;
        downloadToken?: string;
        checkoutUrl?: string;
        error?: string;
      };
      if (data.alreadyPaid && data.downloadToken) {
        go(data.downloadToken);
        return;
      }
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error || "Could not start the payment. Please try again.");
        setBusy(false);
        return;
      }
      window.location.assign(data.checkoutUrl);
    } catch {
      setError("Could not connect to the payment provider. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      {props.mock ? (
        <Alert tone="warn" title="Test mode" className="mb-4">
          Dodo Payments is in local mock mode. This button simulates a successful payment and generates the pack so you
          can test the full flow locally.
        </Alert>
      ) : null}
      {verifying ? (
        <Alert tone="info" title="Confirming your payment" className="mb-4">
          We&apos;re verifying your payment with Dodo Payments and preparing your pack. This usually takes a few seconds.
        </Alert>
      ) : null}
      <Button
        onClick={props.mock ? payMock : payDodo}
        variant="accent"
        className="w-full"
        disabled={busy || verifying || props.disabled}
      >
        <IconLock className="h-4 w-4" />
        {verifying
          ? "Confirming payment…"
          : busy
            ? "Redirecting to secure checkout…"
            : props.mock
              ? "Simulate payment and generate pack"
              : `Pay ${formatPrice(props.amount)}`}
      </Button>
      {error ? (
        <Alert tone="danger" title="Payment status" className="mt-4">
          {error}
        </Alert>
      ) : null}
      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        Payments are processed securely by Dodo Payments. We never see or store your card details. By paying you agree
        to the{" "}
        <a href="/terms" className="underline">
          terms
        </a>{" "}
        and the immediate download.
      </p>
    </div>
  );
}
