export const site = {
  name: "PossessionPack",
  legalEntity: process.env.NEXT_PUBLIC_LEGAL_ENTITY ?? "PossessionPack",
  tagline: "Section 8 and Form 4A packs for England landlords",
  description:
    "Prepare a court-ready Section 8 or Form 4A pack in minutes. Validity checks, notice-period calculations, completion sheets and proof of service. England only.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://possessionpac.uk").replace(/\/+$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@possessionpac.uk",
  helloEmail: process.env.NEXT_PUBLIC_HELLO_EMAIL || "hello@possessionpac.uk",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS ?? "",
  companyNumber: process.env.NEXT_PUBLIC_COMPANY_NUMBER ?? "",
  locale: "en_GB",
  country: "England",
  lastReviewed: "2026-11-29",
} as const;

export function absoluteUrl(path = "/"): string {
  return new URL(path, site.url).toString();
}

export function mailto(subject?: string): string {
  const base = `mailto:${site.email}`;
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base;
}
