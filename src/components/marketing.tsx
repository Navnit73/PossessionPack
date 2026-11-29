import Link from "next/link";
import { IconArrowRight, IconCheck } from "@/components/icons";
import { formatPrice, type Product } from "@/lib/products";
import { Pill } from "@/components/ui";

export function PriceCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  const surface = featured ? "card-forest" : "card";
  const heading = featured ? "text-white" : "text-ink";
  const muted = featured ? "text-white/65" : "text-muted";
  const price = featured ? "text-lime" : "text-forest";
  const item = featured ? "text-white/80" : "text-ink/85";
  const icon = featured ? "text-lime" : "text-forest";
  const button = featured ? "btn-accent" : "btn-primary";

  return (
    <div className={`${surface} relative flex h-full flex-col p-6 sm:p-8`}>
      {featured ? (
        <div className="mb-4">
          <Pill tone="lime">Recommended</Pill>
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className={`display text-2xl ${heading}`}>{product.name}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{product.outcome}</p>
        </div>
      </div>
      <div className="mt-5 flex items-end gap-2">
        <span className={`display text-4xl ${price}`}>{formatPrice(product.price)}</span>
        <span className={`pb-1 text-xs font-semibold ${muted}`}>one-off · {product.turnaround}</span>
      </div>
      <ul className="mt-5 space-y-2.5">
        {product.includes.slice(0, 5).map((line) => (
          <li key={line} className={`flex gap-2.5 text-sm leading-snug ${item}`}>
            <IconCheck className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} />
            {line}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <Link href={product.href} className={`btn ${button} w-full`}>
          {product.cta}
          <IconArrowRight className="h-4 w-4" />
        </Link>
        <p className={`mt-2 text-center text-[11px] ${muted}`}>No subscription. Instant download. 30-day re-download.</p>
      </div>
    </div>
  );
}

export function CtaBand({
  title = "Check your notice before you serve it",
  body = "The free checker takes about two minutes. It flags the blockers that can invalidate a Section 8 notice, then shows you the pack that fixes them.",
  primaryHref = "/section-8-notice/validity",
  primaryLabel = "Run the free checker",
  secondaryHref = "/pricing",
  secondaryLabel = "See the packs",
}: {
  title?: string;
  body?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="container-page my-16 sm:my-24">
      <div className="noise overflow-hidden rounded-[28px] bg-forest p-7 text-white sm:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-lime">Free, no signup</p>
            <h2 className="display mt-3 max-w-2xl text-3xl text-white sm:text-4xl">{title}</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">{body}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link href={primaryHref} className="btn btn-accent">
              {primaryLabel}
            </Link>
            <Link href={secondaryHref} className="btn bg-white/10 text-white hover:bg-white/15">
              {secondaryLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
