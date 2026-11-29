"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">Something went wrong</p>
        <h1 className="display mt-3 text-4xl text-forest">We could not load that page.</h1>
        <p className="mt-4 text-muted">
          Try again. If you were paying for a pack, check your email or use the order lookup before paying again.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={reset} variant="primary">
            Try again
          </Button>
          <ButtonLink href="/order/lookup" variant="outline">
            Find my pack
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
