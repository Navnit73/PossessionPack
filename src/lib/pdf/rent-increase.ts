import { PackPdf, type ChecklistItem } from "@/lib/pdf/builder";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import type { RentIncreaseCase, RentIncreaseResult } from "@/lib/legal/rent-increase";
import type { Issue } from "@/lib/legal/section8";
import { formatDate } from "@/lib/utils";
import { site } from "@/lib/site";

function money(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

function statusFor(issue: Issue): ChecklistItem["status"] {
  if (issue.severity === "pass") return "pass";
  if (issue.severity === "warning") return "warn";
  return "fail";
}

async function summaryPdf(order: OrderRecord, c: RentIncreaseCase, r: RentIncreaseResult): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Form 4A — Case summary and completion sheet");
  pdf.cover({
    brand: site.name,
    documentTitle: "Rent increase pack",
    subtitle: "Section 13 / Form 4A case summary, date checks and a field-by-field completion sheet.",
    orderId: order.orderId,
    preparedFor: c.landlordName || order.email,
    property: `${c.propertyAddress}, ${c.postcode}`,
    generatedOn: formatDate(order.createdAt ?? new Date()),
    badge: "SECTION 13 · FORM 4A PREPARATION",
  });
  pdf.pageBreak();

  pdf.title("Case summary", 22);
  pdf.paragraph(
    "Use this sheet to complete the current Form 4A from GOV.UK. It gives you the parties, the dates and the figures. It is not a replacement for the prescribed form.",
  );

  pdf.sectionTitle("01", "Parties and property");
  pdf.kv("Landlord / agent", c.landlordName || "-", { strong: true });
  pdf.kv("Correspondence address", c.landlordAddress || "-");
  pdf.kv("Property", `${c.propertyAddress}, ${c.postcode}`, { strong: true });
  pdf.kv("Tenant(s)", c.tenantNames.join(", ") || "-");
  pdf.kv("Tenancy started", formatDate(c.tenancyStartDate));

  pdf.sectionTitle("02", "The proposed increase");
  pdf.kv("Current rent", `${money(c.currentRent)} ${c.rentFrequency}`, { strong: true });
  pdf.kv("Proposed rent", `${money(c.proposedRent)} ${c.rentFrequency}`, { strong: true });
  pdf.kv("Increase", `${money(r.increaseAmount)} (${r.increasePercent.toFixed(1)}%)`);
  pdf.kv("Service date", formatDate(c.serviceDate));
  pdf.kv(
    "Service method",
    c.serviceMethod === "hand" ? "Hand delivery" : c.serviceMethod === "post" ? "First-class post" : "Email",
  );

  pdf.sectionTitle("03", "Date calculation");
  pdf.table(
    ["Rule", "Earliest date"],
    [
      ["At least 2 months after service", formatDate(r.earliestByNotice)],
      ["At least 12 months after the tenancy started", formatDate(r.earliestByTenancy)],
      ["At least 12 months after the last increase", r.earliestByLastIncrease ? formatDate(r.earliestByLastIncrease) : "No previous increase recorded"],
      ["Earliest lawful new rent start date", formatDate(r.earliestStartDate)],
    ],
    [330, 160],
  );
  pdf.noteBox(
    "The date that matters",
    `The new rent cannot start before ${formatDate(r.earliestStartDate)} on the facts entered. Enter that date on Form 4A. If you serve later, re-run the pack.`,
    "success",
  );

  pdf.sectionTitle("04", "Form 4A completion sheet");
  pdf.paragraph(
    "Copy each block below into the matching section of the current Form 4A. Check the form version and the guidance on GOV.UK before serving.",
  );
  pdf.subheading("Landlord's notice proposing a new rent");
  pdf.bullet(`Landlord / agent: ${c.landlordName || "[your name]"}`);
  pdf.bullet(`Address: ${c.landlordAddress || "[your correspondence address]"}`);
  pdf.bullet(`Tenant(s): ${c.tenantNames.join(", ") || "[tenant names]"}`);
  pdf.bullet(`Property: ${c.propertyAddress}, ${c.postcode}`);
  pdf.bullet(`Current rent: ${money(c.currentRent)} ${c.rentFrequency}`);
  pdf.bullet(`New rent: ${money(c.proposedRent)} ${c.rentFrequency}`);
  pdf.bullet(`Date the new rent starts: ${formatDate(r.earliestStartDate)}`);
  pdf.bullet(`Date of notice: ${formatDate(c.serviceDate)}`);
  pdf.spacer(6);
  pdf.paragraph("Signed: ______________________________");
  pdf.paragraph("Name: ______________________________");
  pdf.paragraph("Date: ______________________________");

  pdf.noteBox(
    "Tenant challenge",
    "A tenant can challenge the proposed rent at the First-tier Tribunal if they think it is above the open market rent. The tribunal can determine the rent. Keep evidence of comparable rents.",
    "warn",
  );

  return pdf.finish();
}

async function eligibilityPdf(order: OrderRecord, c: RentIncreaseCase, r: RentIncreaseResult): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Form 4A — Eligibility and date check");
  pdf.title("Eligibility and date check", 24);
  pdf.paragraph(
    "These are the checks behind the pack. A green result is not a guarantee; it reflects the answers you gave and the rules reviewed on 29 November 2026.",
  );
  pdf.kv("Order", order.orderId);
  pdf.kv("Property", `${c.propertyAddress}, ${c.postcode}`);
  pdf.kv("Readiness score", `${r.readinessScore}/100`, { strong: true });
  pdf.kv("Blockers", `${r.blockers.length}`);
  pdf.kv("Warnings", `${r.warnings.length}`);
  pdf.spacer(8);

  pdf.noteBox(
    r.blockers.length > 0 ? "Do not serve yet" : r.warnings.length > 0 ? "Check the warnings before serving" : "No blockers found",
    r.blockers.length > 0
      ? "One or more blockers could make the notice invalid or unenforceable. Fix them first."
      : r.warnings.length > 0
        ? "Warnings are not automatic failures, but they should be checked and evidenced."
        : "The answers you gave did not trigger any blockers or warnings.",
    r.blockers.length > 0 ? "danger" : r.warnings.length > 0 ? "warn" : "success",
  );

  pdf.sectionTitle("01", "Checklist");
  pdf.checklist(
    r.issues.map((issue) => ({
      label: issue.title,
      status: statusFor(issue),
      detail: issue.detail,
    })),
  );

  pdf.sectionTitle("02", "The three date rules");
  pdf.paragraph("A Section 13 increase needs all three of these to be true:");
  pdf.numbered(1, `At least 2 months' notice: the earliest date is ${formatDate(r.earliestByNotice)}.`);
  pdf.numbered(2, `At least 12 months after the tenancy started: the earliest date is ${formatDate(r.earliestByTenancy)}.`);
  pdf.numbered(3, `At least 12 months since the last increase: ${r.earliestByLastIncrease ? `the earliest date is ${formatDate(r.earliestByLastIncrease)}.` : "no previous increase was recorded."}`);
  pdf.noteBox(
    "Once a year — not more",
    "A landlord cannot increase the rent more than once a year. If you have already increased the rent in the last 12 months, the date calculation will reflect it. Do not serve a second notice for the same period.",
    "info",
  );

  pdf.sectionTitle("03", "Open market rent and the tribunal");
  pdf.paragraph(
    "The tenant can apply to the First-tier Tribunal to challenge the proposed rent. The tribunal will decide the open market rent. Keep comparables, photographs, and any agent valuation. A large increase is more likely to be challenged.",
  );

  return pdf.finish();
}

async function servicePdf(order: OrderRecord, c: RentIncreaseCase, r: RentIncreaseResult): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Form 4A — Certificate of service and next steps");
  pdf.title("Certificate of service and next steps", 22);
  pdf.kv("Order", order.orderId);
  pdf.kv("Property", `${c.propertyAddress}, ${c.postcode}`);
  pdf.kv("New rent start date", formatDate(r.earliestStartDate), { strong: true });
  pdf.spacer(8);

  pdf.sectionTitle("01", "Certificate of service");
  pdf.paragraph(
    "Complete this certificate immediately after service. Keep it with the signed Form 4A and your postal or delivery evidence.",
  );
  pdf.paragraph(
    `I, ${c.landlordName || "[your name]"}, of ${c.landlordAddress || "[your address]"} certify that on ____________________ I served the Form 4A notice dated ____________________ on the tenant(s) named below at ${c.propertyAddress}, ${c.postcode}.`,
  );
  for (const tenant of c.tenantNames) pdf.bullet(tenant);
  pdf.subheading("Method of service");
  for (const method of ["Hand delivery to the tenant", "Hand delivery to the property", "First-class post", "Recorded / signed-for post", "Email (only if the tenancy allows it or the tenant agreed in writing)"]) {
    pdf.paragraph(`[  ] ${method}`);
  }
  pdf.subheading("Evidence held");
  for (const item of ["Photograph of the notice at the property", "Postal receipt or tracking", "Witness details", "Email and delivery headers", "Tenant acknowledgement"]) {
    pdf.paragraph(`[  ] ${item}`);
  }
  pdf.spacer(8);
  pdf.paragraph("Signed: ______________________________");
  pdf.paragraph("Name: ______________________________");
  pdf.paragraph("Date and time: ______________________________");

  pdf.sectionTitle("02", "Next steps");
  const steps = [
    "Download the current Form 4A from GOV.UK and check it is the version for private landlords in England.",
    "Complete the form using the completion sheet. State the current rent, the new rent and the date the new rent starts.",
    "Serve the notice on every tenant at least 2 months before the new rent start date.",
    "Keep proof of service and a copy of the signed form.",
    "If the tenant challenges the increase, keep your open-market evidence and respond to the tribunal.",
    "Do not charge the new rent before the lawful start date.",
  ];
  steps.forEach((step, index) => pdf.numbered(index + 1, step));

  pdf.noteBox(
    "If the tenant does not pay the new rent",
    "A rent increase notice does not automatically create arrears if the tenant pays the old amount. You may need to consider the rent arrears process and take advice. Do not change the locks or harass the tenant.",
    "warn",
  );

  pdf.sectionTitle("03", "Sources");
  for (const source of [
    "GOV.UK — Assured tenancy forms (Form 4A): https://www.gov.uk/guidance/assured-tenancy-forms",
    "GOV.UK — Renters' Rights Act: an overview for landlords: https://www.gov.uk/guidance/renters-rights-act-an-overview-for-landlords",
    "NRLA — Rent increases: assured tenancies: https://www.nrla.org.uk/resources/managing-your-tenancy/rent-increases-assured-tenancies",
    "TLA — Section 13 notice: how to complete Form 4A: https://landlordassociation.org.uk/landlord-documents/section-13-notice/",
  ]) {
    pdf.bullet(source);
  }

  pdf.noteBox(
    "Not legal advice",
    "PossessionPack prepares documents and checks your answers. It is not a law firm. If the tenant disputes the increase or the tenancy is unusual, take advice from a housing solicitor.",
    "info",
  );

  return pdf.finish();
}

export async function buildRentIncreaseDocuments(
  order: OrderRecord,
  c: RentIncreaseCase,
  r: RentIncreaseResult,
): Promise<StoredDocument[]> {
  const [summary, eligibility, service] = await Promise.all([
    summaryPdf(order, c, r),
    eligibilityPdf(order, c, r),
    servicePdf(order, c, r),
  ]);

  return [
    {
      name: "01-Form-4A-Case-Summary-and-Completion-Sheet.pdf",
      contentType: "application/pdf",
      data: Buffer.from(summary),
    },
    {
      name: "02-Eligibility-and-Date-Check.pdf",
      contentType: "application/pdf",
      data: Buffer.from(eligibility),
    },
    {
      name: "03-Certificate-of-Service-and-Next-Steps.pdf",
      contentType: "application/pdf",
      data: Buffer.from(service),
    },
  ];
}
