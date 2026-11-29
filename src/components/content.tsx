import Link from "next/link";
import { IconChevronDown } from "@/components/icons";

export function Breadcrumbs({
  items,
  className = "mb-6",
}: {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
        <li>
          <Link href="/" className="hover:text-forest">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="text-line">
              /
            </span>
            {item.href ? (
              <Link href={item.href} className="hover:text-forest">
                {item.label}
              </Link>
            ) : (
              <span className="text-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Faq({ items }: { items: Array<{ question: string; answer: string }> }) {
  return (
    <div className="divide-y divide-line rounded-3xl bg-surface">
      {items.map((item) => (
        <details key={item.question} className="group px-5 py-4">
          <summary className="flex items-center justify-between gap-4 text-left text-[15px] font-bold text-ink">
            {item.question}
            <IconChevronDown className="summary-icon h-4 w-4 shrink-0 text-forest" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
