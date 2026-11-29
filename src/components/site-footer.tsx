import Link from "next/link";
import { site } from "@/lib/site";
import { IconArrowUpRight, IconMail, IconMapPin } from "@/components/icons";

const columns = [
  {
    title: "Products",
    links: [
      { href: "/section-8-notice", label: "Section 8 notices" },
      { href: "/section-8-notice/form-3a", label: "Form 3A guide" },
      { href: "/rent-increase-notice", label: "Rent increases" },
      { href: "/rent-increase-notice/form-4a", label: "Form 4A guide" },
      { href: "/pricing", label: "Pricing" },
      { href: "/sample-pack", label: "Free sample" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/guides", label: "All guides" },
      { href: "/guides/how-to-serve-a-section-8-notice", label: "How to serve a notice" },
      { href: "/guides/section-8-rent-arrears-evidence", label: "Rent arrears evidence" },
      { href: "/guides/rent-increase-rules-2026", label: "Rent increase rules" },
      { href: "/renters-rights-act-information-sheet", label: "Information Sheet 2026" },
      { href: "/written-statement-of-terms", label: "Written statement of terms" },
      { href: "/faqs", label: "FAQs" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/editorial-policy", label: "Editorial policy" },
      { href: "/contact", label: "Contact" },
      { href: "/accessibility", label: "Accessibility" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy" },
      { href: "/refunds", label: "Refunds" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/cookies", label: "Cookies" },
      { href: "/security", label: "Security" },
      { href: "/legal-updates", label: "Legal updates" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-[#0f2f24] text-white">
      <div className="container-page py-14">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-forest">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 3h9l4 4v14H6z" />
                  <path d="M14 3v5h5" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
              </span>
              <span className="display text-[22px] font-semibold">PossessionPack</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              Section 8 and Form 4A preparation packs for landlords in England. Validity checks, notice-period
              calculations, completion sheets and proof of service. Not a law firm.
            </p>
            <div className="mt-6 space-y-2 text-sm text-white/75">
              <p className="flex items-center gap-2">
                <IconMail className="h-4 w-4 text-lime" />
                <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
                  {site.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <IconMapPin className="h-4 w-4 text-lime" />
                England only
              </p>
              {site.address ? <p className="text-white/60">{site.address}</p> : null}
            </div>
            <p className="mt-6 inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/65">
              Last reviewed {new Date(site.lastReviewed).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-lime">{column.title}</p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-sm text-white/70 transition hover:text-white">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/55 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl">
            {site.name} prepares documents and checks the answers you provide. It is not legal advice, a solicitor
            service, or a guarantee that a court will make a possession order. England only. Always check the current
            prescribed forms on GOV.UK before serving.
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} {site.legalEntity}
          </p>
        </div>
      </div>
    </footer>
  );
}
