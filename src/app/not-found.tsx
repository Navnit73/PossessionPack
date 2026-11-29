import Link from "next/link";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="container-page py-20 sm:py-28">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest">404</p>
        <h1 className="display mt-3 text-4xl text-forest sm:text-5xl">That page is not here.</h1>
        <p className="mt-4 text-muted">
          The link may be old, or the order may have expired. Try the Section 8 guide, the free checker or the order
          lookup.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/section-8-notice" variant="primary">
            Section 8 guide
          </ButtonLink>
          <ButtonLink href="/section-8-notice/validity" variant="outline">
            Free checker
          </ButtonLink>
          <ButtonLink href="/order/lookup" variant="ghost">
            Find my pack
          </ButtonLink>
        </div>
        <p className="mt-8 text-sm text-muted">
          Still stuck?{" "}
          <Link href="/contact" className="font-semibold text-forest underline">
            Contact us
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
