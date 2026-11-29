"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Alert } from "@/components/ui";
import { IconRefresh } from "@/components/icons";

export function RetryGeneration({ orderId, accessToken }: { orderId: string; accessToken: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function retry() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/documents/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, accessToken }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not generate the pack. Contact support.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Button onClick={retry} variant="primary" disabled={busy}>
        <IconRefresh className="h-4 w-4" />
        {busy ? "Generating…" : "Generate my pack now"}
      </Button>
      {error ? (
        <Alert tone="danger" title="Generation failed" className="mt-3">
          {error}
        </Alert>
      ) : null}
    </div>
  );
}
