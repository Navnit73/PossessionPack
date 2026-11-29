import Link from "next/link";
import { IconArrowRight, IconChevronDown, IconMenu } from "@/components/icons";
import { site } from "@/lib/site";

const nav = [
  { href: "/section-8-notice", label: "Section 8" },
  { href: "/rent-increase-notice", label: "Rent increase" },
  { href: "/guides", label: "Guides" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-forest text-white">
      <div className="hidden bg-[#0f2f24] sm:block">
        <div className="container-page flex items-center justify-between py-1.5 text-[11px] font-semibold tracking-wide text-white/65">
          <p>England only · Updated 29 November 2026</p>
          <p>Document preparation, not legal advice</p>
        </div>
      </div>
      <div className="container-page flex items-center justify-between gap-4 py-3.5">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-forest">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 3h9l4 4v14H6z" />
              <path d="M14 3v5h5" />
              <path d="M9 13h6M9 17h4" />
            </svg>
          </span>
          <span className="leading-none">
            <span className="display block text-[20px] font-semibold tracking-tight text-white">PossessionPack</span>
            <span className="mt-1 hidden text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 sm:block">
              England landlord packs
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/section-8-notice/validity" className="btn btn-sm bg-white/10 text-white hover:bg-white/15">
            Free checker
          </Link>
          <Link href="/build/section-8" className="btn btn-accent btn-sm">
            Build my pack
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <details className="relative md:hidden">
          <summary className="btn btn-sm bg-white/10 text-white list-none" aria-label="Open menu">
            <IconMenu className="h-5 w-5" />
            Menu
            <IconChevronDown className="summary-icon h-4 w-4" />
          </summary>
          <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(88vw,320px)] rounded-3xl bg-[#0f2f24] p-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid gap-2 border-t border-white/10 pt-3">
              <Link href="/section-8-notice/validity" className="btn btn-sm bg-white/10 text-white hover:bg-white/15">
                Free validity checker
              </Link>
              <Link href="/build/section-8" className="btn btn-accent btn-sm">
                Build my Section 8 pack
              </Link>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
