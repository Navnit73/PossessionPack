"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, Input } from "@/components/ui";
import { IconArrowRight } from "@/components/icons";

export function OrderLookupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/order-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, orderRef }),
      });
      const data = (await res.json()) as { downloadToken?: string; error?: string };
      if (!res.ok || !data.downloadToken) {
        setError(data.error || "No order matched those details.");
        return;
      }
      router.push(`/order/${data.downloadToken}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Email used at checkout" htmlFor="lookup-email">
        <Input
          id="lookup-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
      </Field>
      <Field label="Order reference" hint="It starts with LP-, for example LP-A1B2C3D4E5." htmlFor="lookup-ref">
        <Input
          id="lookup-ref"
          value={orderRef}
          onChange={(e) => setOrderRef(e.target.value.toUpperCase())}
          placeholder="LP-XXXXXXXXXX"
          required
        />
      </Field>
      {error ? <Alert tone="danger" title="Could not find the order">{error}</Alert> : null}
      <Button type="submit" variant="primary" className="w-full" disabled={busy}>
        {busy ? "Looking up…" : "Find my pack"}
        <IconArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
