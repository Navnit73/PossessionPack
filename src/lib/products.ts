export type ProductId = "section8" | "rentIncrease";

export type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  price: number; // pence
  currency: "GBP";
  description: string;
  outcome: string;
  includes: string[];
  cta: string;
  href: string;
  checkoutDescription: string;
  turnaround: string;
};

export const products: Record<ProductId, Product> = {
  section8: {
    id: "section8",
    name: "Section 8 Notice Pack",
    shortName: "Section 8 Pack",
    price: 3900,
    currency: "GBP",
    description:
      "A guided preparation pack for a Section 8 possession notice on Form 3A, with a validity check, notice-period calculation, completion sheet, certificate of service and evidence checklist.",
    outcome: "Everything you need to complete Form 3A correctly — and prove you served it.",
    includes: [
      "Form 3A completion sheet with every field in order",
      "Ground eligibility check and longest-notice calculation",
      "Deposit, EPC, gas, EICR, licensing and information-sheet checks",
      "Rent arrears schedule template (Ground 8 / 10 / 11)",
      "Certificate of service template",
      "Evidence checklist and next-steps guide",
      "Instant PDF download, no subscription",
    ],
    cta: "Build my Section 8 pack",
    href: "/build/section-8",
    checkoutDescription: "Section 8 Notice Pack — Form 3A preparation, validity check and service evidence",
    turnaround: "Instant download",
  },
  rentIncrease: {
    id: "rentIncrease",
    name: "Rent Increase Pack (Form 4A)",
    shortName: "Form 4A Pack",
    price: 2900,
    currency: "GBP",
    description:
      "A guided preparation pack for a Section 13 rent increase on Form 4A, with the 2-month and 12-month checks, completion sheet and certificate of service.",
    outcome: "A compliant rent-increase pack, with the dates checked before you serve.",
    includes: [
      "Form 4A completion sheet with every field in order",
      "2-month notice and 12-month frequency checks",
      "Earliest lawful rent-start date calculation",
      "Tenant challenge and tribunal explainer",
      "Certificate of service template",
      "Next-steps guide",
      "Instant PDF download, no subscription",
    ],
    cta: "Build my Form 4A pack",
    href: "/build/rent-increase",
    checkoutDescription: "Rent Increase Pack — Form 4A preparation, date checks and service evidence",
    turnaround: "Instant download",
  },
};

export const productList = [products.section8, products.rentIncrease];

export function isProductId(value: string): value is ProductId {
  return value === "section8" || value === "rentIncrease";
}

export function getProduct(id: ProductId): Product {
  return products[id];
}

export function formatPrice(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
  }).format(pence / 100);
}
