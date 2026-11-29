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
      "Form 3A completion sheet, question by question (1.1 to 5.7)",
      "The official GOV.UK legal wording for your grounds, ready for question 4.2",
      "Ground eligibility check and the question 2.1 date, with postal service allowed for",
      "Deposit, Breathing Space, EPC, gas, EICR, licensing and Information Sheet checks",
      "Rent arrears schedule pre-filled with your rent due dates (Grounds 8, 10, 11)",
      "Evidence checklist, service record and court next steps (N5, N119)",
      "One complete PDF with contents, plus separate files. Instant download, no subscription",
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
      "A guided preparation pack for a Section 13 rent increase on Form 4A, with the 2-month, 52-week and rent-day checks, completion sheet, covering letter and service record.",
    outcome: "A compliant rent-increase pack, with the dates checked before you serve.",
    includes: [
      "Form 4A completion sheet, question by question (1.1 to 4.7)",
      "Start date that meets all three Note A rules: 2 months, 52/53 weeks, and a rent day",
      "Charges-in-rent table and signature guidance",
      "Tenant challenge and tribunal explainer",
      "Covering letter and service record",
      "Next-steps guide",
      "One complete PDF with contents, plus separate files. Instant download, no subscription",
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
