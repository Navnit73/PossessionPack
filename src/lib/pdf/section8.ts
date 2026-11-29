import { PackPdf, type ChecklistItem } from "@/lib/pdf/builder";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import type { Issue, Section8Case, Section8Result } from "@/lib/legal/section8";
import { evidenceForGrounds, formatMoney, groundParticulars } from "@/lib/legal/section8";
import { formatDate, parseISODate, toISODate } from "@/lib/utils";
import { site } from "@/lib/site";

function generatedOn(order: OrderRecord): string {
  return formatDate(order.createdAt ?? new Date());
}

function coverMeta(order: OrderRecord, c: Section8Case, title: string, subtitle: string) {
  return {
    brand: site.name,
    documentTitle: title,
    subtitle,
    orderId: order.orderId,
    preparedFor: c.landlordName || order.email,
    property: `${c.propertyAddress}, ${c.postcode}`,
    generatedOn: generatedOn(order),
    badge: "SECTION 8 · FORM 3A PREPARATION",
  };
}

function statusFor(issue: Issue): ChecklistItem["status"] {
  if (issue.severity === "pass") return "pass";
  if (issue.severity === "warning") return "warn";
  return "fail";
}

async function caseSummaryPdf(order: OrderRecord, c: Section8Case, r: Section8Result): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Section 8 — Case summary and Form 3A completion sheet");
  pdf.cover(
    coverMeta(
      order,
      c,
      "Section 8 notice pack",
      "Case summary, notice-period calculation and a field-by-field Form 3A completion sheet.",
    ),
  );
  pdf.pageBreak();

  pdf.title("Case summary", 22);
  pdf.paragraph(
    "This sheet pulls the facts from your answers into the order they appear on Form 3A. Use it to complete the current prescribed form downloaded from GOV.UK. Do not serve this sheet instead of Form 3A.",
  );

  pdf.sectionTitle("01", "The parties and the property");
  pdf.kv("Landlord / agent", c.landlordName || "-", { strong: true });
  pdf.kv("Correspondence address", c.landlordAddress || "-");
  pdf.kv("Property", `${c.propertyAddress}, ${c.postcode}`, { strong: true });
  pdf.kv("Tenant(s)", c.tenantNames.join(", ") || "-");
  pdf.kv("Tenancy started", formatDate(c.tenancyStartDate));
  pdf.kv("Rent", `${formatMoney(c.rentAmount)} ${c.rentFrequency}`);
  pdf.kv("Deposit taken", c.depositTaken ? "Yes" : "No");
  pdf.kv("Service date", formatDate(c.serviceDate));
  pdf.kv(
    "Service method",
    c.serviceMethod === "hand" ? "Hand delivery" : c.serviceMethod === "post" ? "First-class post" : "Email",
  );

  pdf.sectionTitle("02", "Notice calculation");
  const groundRows = r.selectedGrounds.map((ground) => [
    ground.id,
    ground.name.replace(/^Ground\s+\S+\s+—\s+/, ""),
    ground.type === "mandatory" ? "Mandatory" : "Discretionary",
    ground.notice.label,
  ]);
  pdf.table(["Ground", "What it covers", "Type", "Minimum notice"], groundRows, [52, 250, 95, 94]);
  pdf.kv("Longest notice period", r.noticeLabel, { strong: true });
  pdf.kv("Earliest court application", formatDate(r.earliestCourtDate), { strong: true });
  pdf.kv("Notice valid until", formatDate(r.noticeValidUntil));
  pdf.kv("First 12 months end", formatDate(r.first12MonthsEnd));
  if (r.arrears) {
    pdf.kv(
      "Ground 8 arrears",
      `${formatMoney(r.arrears.amount)} against a ${formatMoney(r.arrears.required)} threshold (${r.arrears.basis}) — ${r.arrears.met ? "met" : "not met"}`,
    );
  }
  pdf.noteBox(
    "How the earliest date is calculated",
    "The date is the date you served (or will serve) plus the longest notice period of the grounds selected. If Ground 7A or Ground 14 is included, court proceedings may begin immediately, but the other grounds may still need their own period. Always check the tenancy's service clause and deemed-service rules.",
    "info",
  );

  pdf.sectionTitle("03", "Form 3A completion sheet");
  pdf.paragraph(
    "Copy each block below into the matching section of the current Form 3A. The form requires the full legal text of every ground; copy that wording from the official legal-wording document linked on GOV.UK. This sheet gives you the facts, dates and particulars, not a replacement for the statutory wording.",
  );

  pdf.subheading("Section 1 — To (tenant)");
  for (const tenant of c.tenantNames) {
    pdf.bullet(`Name: ${tenant}`);
  }
  pdf.bullet(`Address: ${c.propertyAddress}, ${c.postcode}`);

  pdf.subheading("Section 2 — Property");
  pdf.bullet(`${c.propertyAddress}, ${c.postcode}`);

  pdf.subheading("Section 3 — Landlord / agent");
  pdf.bullet(`Name: ${c.landlordName || "[your name]"}`);
  pdf.bullet(`Address: ${c.landlordAddress || "[your correspondence address]"}`);

  pdf.subheading("Section 4 — Grounds relied on");
  for (const item of groundParticulars(c)) {
    pdf.bullet(`${item.ground.name} (${item.ground.type}) — notice: ${item.ground.notice.label}`);
    pdf.small(`Statutory wording: copy the exact text for Ground ${item.ground.id} from the GOV.UK Form 3A legal-wording document.`);
    pdf.paragraph(item.particulars || "[add your facts]", { size: 9.6, color: undefined });
    pdf.spacer(4);
  }
  if (c.additionalFacts.trim()) {
    pdf.subheading("Additional facts");
    pdf.paragraph(c.additionalFacts);
  }

  pdf.subheading("Section 5 — Earliest date for court proceedings");
  pdf.paragraph(formatDate(r.earliestCourtDate), { size: 12 });
  pdf.small("Enter this date in the Form 3A field for the earliest date on which proceedings may begin.");

  pdf.subheading("Section 6 — Signature and date");
  pdf.paragraph("Signed: ______________________________");
  pdf.paragraph("Name: ______________________________");
  pdf.paragraph("Date: ______________________________");
  pdf.small("Sign as the landlord or the landlord's authorised agent. Keep a copy of the signed form.");

  pdf.noteBox(
    "Before you serve",
    "Check the form version is current. The prescribed form can be reissued. This pack was generated from rules reviewed on 29 November 2026. Re-check GOV.UK before service.",
    "warn",
  );

  return pdf.finish();
}

async function validityPdf(order: OrderRecord, c: Section8Case, r: Section8Result): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Section 8 — Validity and compliance checklist");
  pdf.title("Validity and compliance checklist", 24);
  pdf.paragraph(
    "This checklist records what you told us and flags the issues that can undermine a Section 8 notice. A green result is not a guarantee that a court will accept the notice. A red result should be fixed, or reviewed with a solicitor, before you serve.",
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
      ? "One or more blockers could invalidate the notice or prevent a possession order. Fix them first, or take legal advice."
      : r.warnings.length > 0
        ? "Warnings are not automatic failures, but a court or the tenant may challenge them. Keep the evidence."
        : "The answers you gave did not trigger any blockers or warnings. Keep the supporting documents with this pack.",
    r.blockers.length > 0 ? "danger" : r.warnings.length > 0 ? "warn" : "success",
  );

  pdf.sectionTitle("01", "Blockers");
  if (r.blockers.length === 0) {
    pdf.paragraph("None recorded.");
  } else {
    for (const issue of r.blockers) {
      pdf.subheading(issue.title);
      pdf.paragraph(issue.detail);
      if (issue.fix) pdf.paragraph(`Fix: ${issue.fix}`, { size: 9.6, color: undefined });
      pdf.spacer(4);
    }
  }

  pdf.sectionTitle("02", "Warnings");
  if (r.warnings.length === 0) {
    pdf.paragraph("None recorded.");
  } else {
    for (const issue of r.warnings) {
      pdf.subheading(issue.title);
      pdf.paragraph(issue.detail);
      if (issue.fix) pdf.paragraph(`Fix: ${issue.fix}`, { size: 9.6, color: undefined });
      pdf.spacer(4);
    }
  }

  pdf.sectionTitle("03", "Full checklist");
  const items: ChecklistItem[] = r.issues.map((issue) => ({
    label: issue.title,
    status: statusFor(issue),
    detail: issue.detail,
  }));
  pdf.checklist(items);

  pdf.sectionTitle("04", "Documents to keep with the pack");
  for (const doc of [
    "Signed tenancy agreement and any renewal or variation",
    "Deposit protection certificate and prescribed information, with proof of service",
    "Current EPC and proof it was given to the tenant",
    "Current gas safety record (CP12) and proof it was given",
    "EICR and proof it was given",
    "Property licence, if required, and conditions",
    "Renters' Rights Act Information Sheet 2026 and proof of service",
    "Written statement of terms for tenancies from 1 May 2026",
    "Rent statement, bank statements and arrears calculation",
    "Evidence for each ground: messages, photos, invoices, witness statements, reports",
    "Proof of service of the Section 8 notice",
  ]) {
    pdf.bullet(doc);
  }

  pdf.noteBox(
    "The limit of this check",
    "This is an automated check based on your answers. It does not review your documents, verify the law, or predict a court's decision. If a blocker or warning is unclear, take advice from a housing solicitor.",
    "info",
  );

  return pdf.finish();
}

async function evidencePdf(order: OrderRecord, c: Section8Case, r: Section8Result): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Section 8 — Evidence, arrears schedule and certificate of service");
  pdf.title("Evidence and service", 24);
  pdf.paragraph(
    "The notice starts the process; the evidence wins the case. Use this pack to organise the documents a court will expect and to record how the notice was served.",
  );
  pdf.kv("Order", order.orderId);
  pdf.kv("Property", `${c.propertyAddress}, ${c.postcode}`);
  pdf.spacer(8);

  pdf.sectionTitle("01", "Evidence checklist by ground");
  for (const ground of r.selectedGrounds) {
    pdf.subheading(ground.name);
    pdf.small(ground.plain);
    for (const item of ground.evidence) pdf.bullet(item);
    pdf.spacer(4);
  }
  if (r.selectedGrounds.length === 0) pdf.paragraph("No grounds selected.");

  pdf.sectionTitle("02", "Rent arrears schedule");
  pdf.paragraph(
    "Complete this schedule for Grounds 8, 10 or 11. The court will expect the rent, the payment frequency and every missed payment to reconcile. Attach the rent statement and bank statements.",
  );
  const rows: string[][] = [];
  for (let i = 0; i < 10; i++) rows.push(["", "", "", "", ""]);
  pdf.table(["Rent due date", "Amount due", "Amount paid", "Balance", "Notes"], rows, [100, 85, 85, 80, 141]);
  pdf.kv("Arrears at service", r.arrears ? formatMoney(r.arrears.amount) : "—", { strong: true });
  pdf.kv("Ground 8 threshold", r.arrears ? `${formatMoney(r.arrears.required)} (${r.arrears.basis})` : "Not applicable");
  pdf.small("Keep the schedule up to date: Ground 8 is assessed again at the hearing.");

  pdf.sectionTitle("03", "Certificate of service");
  pdf.paragraph(
    "Complete this certificate immediately after service. It is a record, not conclusive proof. Keep the original with the notice and any postal or delivery evidence.",
  );
  pdf.paragraph(
    `I, ${c.landlordName || "[your name]"}, of ${c.landlordAddress || "[your address]"} certify that on ____________________ I served the Section 8 notice dated ____________________ on the tenant(s) named below at ${c.propertyAddress}, ${c.postcode}.`,
  );
  pdf.spacer(6);
  pdf.subheading("Tenant(s) served");
  for (const tenant of c.tenantNames) pdf.bullet(tenant);
  pdf.subheading("Method of service");
  for (const method of ["Hand delivery to the tenant", "Hand delivery to the property (left in a prominent place)", "First-class post", "Recorded / signed-for post", "Email (only if the tenancy allows it or the tenant agreed in writing)"]) {
    pdf.paragraph(`[  ] ${method}`);
  }
  pdf.subheading("Evidence held");
  for (const evidence of ["Photograph of the notice at the property", "Postal receipt or tracking number", "Witness name and contact details", "Email sent and delivery headers", "Tenant acknowledgement"]) {
    pdf.paragraph(`[  ] ${evidence}`);
  }
  pdf.spacer(8);
  pdf.paragraph("Signed: ______________________________");
  pdf.paragraph("Name: ______________________________");
  pdf.paragraph("Date and time: ______________________________");
  pdf.paragraph("Witness (if applicable): ______________________________");

  pdf.noteBox(
    "Service is a common failure point",
    "Serve every tenant named on the tenancy. Check the tenancy's service clause and the deemed-service rules. If you are unsure, use hand delivery with a witness or recorded post and keep the evidence.",
    "warn",
  );

  return pdf.finish();
}

async function nextStepsPdf(order: OrderRecord, c: Section8Case, r: Section8Result): Promise<Uint8Array> {
  const pdf = await PackPdf.create("Section 8 — Next steps and sources");
  pdf.title("Next steps", 24);
  pdf.paragraph(
    "This is the process after the pack. It is general information, not legal advice. Court timescales vary and the tenant may defend the claim.",
  );
  pdf.kv("Order", order.orderId);
  pdf.kv("Earliest court application", formatDate(r.earliestCourtDate), { strong: true });
  pdf.kv("Notice valid until", formatDate(r.noticeValidUntil));
  pdf.spacer(6);

  pdf.sectionTitle("01", "What to do, in order");
  const steps = [
    "Download the current Form 3A from GOV.UK and check it is the version for private landlords in England.",
    "Copy the statutory wording for each ground from the official legal-wording document, then add your facts from the completion sheet.",
    "Complete every field, including every tenant's name, the property address, the earliest court date, your signature and the date.",
    "Serve the notice on every tenant using a method the tenancy allows. Keep the evidence and complete the certificate of service.",
    "Wait until the notice period ends. Do not change the locks, remove belongings or harass the tenant; that can be a criminal offence.",
    "If the tenant has not left, apply to court for a possession order within 12 months of service. Attach the notice, proof of service and the evidence for each ground.",
  ];
  steps.forEach((step, index) => pdf.numbered(index + 1, step));

  pdf.sectionTitle("02", "If the tenant pays or disputes the arrears");
  pdf.paragraph(
    "Ground 8 is assessed at both service and the hearing. If the tenant pays enough to drop below three months' arrears before the hearing, the mandatory ground may fail. Grounds 10 and 11 are discretionary fallback grounds, but the judge will weigh reasonableness. Keep the rent statement current and consider advice before the hearing.",
  );

  pdf.sectionTitle("03", "If the notice is challenged");
  pdf.paragraph(
    "The tenant may argue that the form is wrong, a ground does not apply, the notice period is too short, the deposit was not protected, or the notice was not served. Keep every document and take advice early. An invalid notice usually means starting again with a fresh notice.",
  );

  pdf.noteBox(
    "Illegal eviction warning",
    "Do not change the locks, remove the tenant's belongings, cut off utilities or threaten the tenant to make them leave. Doing so can be a criminal offence and can expose you to claims and penalties. Use the court process.",
    "danger",
  );

  pdf.sectionTitle("04", "Sources to check");
  for (const source of [
    "GOV.UK — Assured tenancy forms (Form 3A and the legal wording): https://www.gov.uk/guidance/assured-tenancy-forms",
    "GOV.UK — Renters' Rights Act: an overview for landlords: https://www.gov.uk/guidance/renters-rights-act-an-overview-for-landlords",
    "GOV.UK — Tenancy agreements: written information for your tenant: https://www.gov.uk/guidance/tenancy-agreements-written-information-for-your-tenant",
    "NRLA — Section 8 notices: a guide for landlords in England: https://www.nrla.org.uk/resources/ending-your-tenancy/section-8-notice",
    "Legislation — Housing Act 1988, Schedule 2: https://www.legislation.gov.uk/ukpga/1988/50/schedule/2",
  ]) {
    pdf.bullet(source);
  }

  pdf.sectionTitle("05", "When to take legal advice");
  for (const item of [
    "You are unsure whether the tenancy is an assured tenancy.",
    "The property is licensed, an HMO, or subject to enforcement action.",
    "The tenant has made a repair complaint or the council has served a notice.",
    "You are mixing Grounds 1, 1A or 4A with other grounds.",
    "The tenant has a disability, is vulnerable, or has a representative.",
    "The arrears are close to the Ground 8 threshold or the tenant is paying erratically.",
    "You need to apply to court and are unsure about the claim form or fees.",
  ]) {
    pdf.bullet(item);
  }

  pdf.noteBox(
    "This pack is not a substitute for advice",
    "PossessionPack prepares documents and checks your answers. It is not a law firm and does not provide legal advice. For a contested case, unusual facts, or a tenant who has legal representation, instruct a housing solicitor.",
    "info",
  );

  return pdf.finish();
}

export async function buildSection8Documents(
  order: OrderRecord,
  c: Section8Case,
  r: Section8Result,
): Promise<StoredDocument[]> {
  const [summary, validity, evidence, nextSteps] = await Promise.all([
    caseSummaryPdf(order, c, r),
    validityPdf(order, c, r),
    evidencePdf(order, c, r),
    nextStepsPdf(order, c, r),
  ]);

  return [
    {
      name: "01-Section-8-Case-Summary-and-Form-3A-Completion-Sheet.pdf",
      contentType: "application/pdf",
      data: Buffer.from(summary),
    },
    {
      name: "02-Validity-and-Compliance-Checklist.pdf",
      contentType: "application/pdf",
      data: Buffer.from(validity),
    },
    {
      name: "03-Evidence-Arrears-Schedule-and-Certificate-of-Service.pdf",
      contentType: "application/pdf",
      data: Buffer.from(evidence),
    },
    {
      name: "04-Next-Steps-and-Sources.pdf",
      contentType: "application/pdf",
      data: Buffer.from(nextSteps),
    },
  ];
}
