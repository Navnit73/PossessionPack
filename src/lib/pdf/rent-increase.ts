import { PackPdf, type ChecklistItem, type DocMeta, type KeyDate } from "@/lib/pdf/builder";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import type { RentIncreaseCase, RentIncreaseResult } from "@/lib/legal/rent-increase";
import type { Issue } from "@/lib/legal/section8";
import { formatMoney } from "@/lib/legal/section8";
import { addDaysISO, formatDate } from "@/lib/utils";
import { site } from "@/lib/site";

const RULES_REVIEWED = formatDate(site.lastReviewed);
const PACK_NAME = "Rent Increase Pack (Form 4A)";

type Ctx = { order: OrderRecord; c: RentIncreaseCase; r: RentIncreaseResult; meta: DocMeta };

function docMeta(order: OrderRecord): DocMeta {
  return {
    brand: site.name,
    packName: PACK_NAME,
    orderId: order.orderId,
    preparedOn: formatDate(order.paidAt ?? order.createdAt ?? new Date()),
    rulesReviewed: RULES_REVIEWED,
    site: site.url.replace(/^https?:\/\//, ""),
  };
}

const per = (c: RentIncreaseCase) => (c.rentFrequency === "monthly" ? "per month" : c.rentFrequency === "weekly" ? "per week" : "per fortnight");
const propertyLine = (c: RentIncreaseCase) => [c.propertyAddress, c.postcode].filter((p) => p && p.trim()).join(", ");
const serviceLabel = (c: RentIncreaseCase) => (c.serviceMethod === "hand" ? "By hand" : c.serviceMethod === "post" ? "Registered post" : "Email (agreed in the tenancy)");

function statusFor(issue: Issue): ChecklistItem["status"] {
  if (issue.severity === "pass") return "pass";
  if (issue.severity === "warning") return "warn";
  return "fail";
}

function overallStatus(r: RentIncreaseResult) {
  if (r.blockers.length > 0) {
    return {
      tone: "danger" as const,
      label: `Do not serve yet: ${r.blockers.length} blocker${r.blockers.length === 1 ? "" : "s"} found`,
      detail: `${r.blockers.map((b) => b.title).join("; ")}. Fix these first. The eligibility check explains each one.`,
    };
  }
  if (r.warnings.length > 0) {
    return {
      tone: "warn" as const,
      label: `No blockers. ${r.warnings.length} point${r.warnings.length === 1 ? "" : "s"} to check`,
      detail: "Read the eligibility and date check before serving.",
    };
  }
  return {
    tone: "success" as const,
    label: "No blockers or warnings on the answers given",
    detail: "The start date below meets all three rules in Note A of Form 4A on the facts you entered.",
  };
}

function keyDates(c: RentIncreaseCase, r: RentIncreaseResult): KeyDate[] {
  return [
    {
      label: c.serviceMethod === "post" ? "Post on" : "Serve on",
      value: formatDate(c.serviceDate),
      note: c.serviceMethod === "post" ? `Treated as served ${formatDate(r.effectiveServiceDate)}` : serviceLabel(c),
    },
    { label: "Form 4A question 4.6", value: formatDate(r.earliestStartDate), note: "New rent starts (a rent day)", highlight: true },
    { label: "New rent", value: `${formatMoney(c.proposedRent)}`, note: `${per(c)} · up ${r.increasePercent.toFixed(1)}%` },
  ];
}

function writeOverview(pdf: PackPdf, { c, r }: Ctx) {
  pdf.setRunningTitle("Case summary");
  pdf.mark("1. Case summary");
  pdf.title("Case summary", "Your figures and the dates that matter. Then use the completion sheet to fill in the official Form 4A.");
  const status = overallStatus(r);
  pdf.noteBox(status.label, status.detail, status.tone);
  pdf.keyDates(keyDates(c, r));

  pdf.sectionTitle("A", "Parties and tenancy");
  pdf.kv(c.signatoryCapacity === "agent" ? "Landlord's agent" : "Landlord", c.landlordName, { strong: true });
  pdf.kv("Contact address", c.landlordAddress);
  pdf.kv("Property", propertyLine(c), { strong: true });
  pdf.kv(c.tenantNames.length === 1 ? "Tenant" : `Tenants (${c.tenantNames.length})`, c.tenantNames.join("\n"));
  pdf.kv("Tenancy started", formatDate(c.tenancyStartDate));
  pdf.kv("Last increase took effect", c.lastIncreaseDate ? formatDate(c.lastIncreaseDate) : "No previous increase");

  pdf.sectionTitle("B", "The increase");
  pdf.table(
    ["", "Amount", "Frequency"],
    [
      ["Current rent (Q4.1)", formatMoney(c.currentRent), per(c)],
      ["Proposed rent (Q4.5)", formatMoney(c.proposedRent), per(c)],
      ["Increase", `${formatMoney(r.increaseAmount)} (${r.increasePercent.toFixed(1)}%)`, per(c)],
    ],
    [215, 160, 120],
    { align: ["left", "right", "left"] },
  );

  pdf.sectionTitle("C", "How the start date is worked out");
  pdf.table(
    ["Rule (Form 4A Note A)", "Earliest date"],
    [
      [`A2 · At least 2 months after service (served ${formatDate(r.effectiveServiceDate)})`, formatDate(r.earliestByNotice)],
      ["A3 · First increase: 52 weeks after the tenancy began", formatDate(r.earliestByTenancy)],
      [
        `A3 · ${r.fiftyThreeWeekRule ? "53" : "52"} weeks after the last increase`,
        r.earliestByLastIncrease ? formatDate(r.earliestByLastIncrease) : "Not applicable",
      ],
      ["Latest of the above", formatDate(r.earliestBeforeAlignment)],
      ["A4 · Moved to the start of a tenancy period (rent day)", formatDate(r.earliestStartDate)],
    ],
    [345, 150],
    { boldLastRow: true },
  );
  pdf.small(
    `Rent days are assumed to fall on the same ${c.rentFrequency === "monthly" ? "day of the month" : "weekday"} as the tenancy start date. If your agreement says periods start on a different day, use that day. You can choose a later start date, but it must still fall on a rent day.`,
  );
}

function writeSheet(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Form 4A completion sheet");
  pdf.mark("2. Form 4A completion sheet");
  pdf.title(
    "Form 4A completion sheet",
    "Each box matches a question on the official Form 4A (version 05.26): Landlord's notice proposing a new rent for assured tenancies in the private rented sector. Copy the answers onto the current form from GOV.UK, then sign and date it.",
  );
  pdf.noteBox("Use the right form", "Form 4A is for private landlords in England from 1 May 2026. Form 4 is for social landlords. A notice on the wrong or an old form is invalid and does not increase the rent.", "warn");

  pdf.sectionTitle("1", "The tenant(s) details", { mark: true });
  pdf.formField("1.1", "Name(s) of tenant(s)", c.tenantNames.join("\n"), { note: "If it is a joint tenancy, provide the names of each of the tenants." });
  pdf.formField("1.2", "Address of premises to which the tenancy relates", [c.propertyAddress, c.postcode].filter(Boolean).join("\n"));

  pdf.sectionTitle("2", "Details of the landlord", { mark: true });
  pdf.formField("2.1", "Name", c.signatoryCapacity === "landlord" ? c.landlordName : "", {
    note: c.signatoryCapacity === "agent" ? "You are the agent: enter the landlord's own name here and your details in section 3." : undefined,
  });
  pdf.formField("2.2", "Contact address", c.signatoryCapacity === "landlord" ? c.landlordAddress : "");
  pdf.formField("2.3", "Contact details: phone number and email", c.signatoryCapacity === "landlord" ? [c.landlordPhone, c.landlordEmail].filter(Boolean).join("\n") : "", {
    note: "Recommended but optional. If you give an email address, the tenant and the tribunal may use it to serve documents on you.",
  });

  pdf.sectionTitle("3", "Details of the agent (if applicable)", { mark: true });
  if (c.signatoryCapacity === "agent") {
    pdf.formField("3.1", "Name", c.landlordName);
    pdf.formField("3.2", "Contact address", c.landlordAddress);
    pdf.formField("3.3", "Contact details: phone number and email", [c.landlordPhone, c.landlordEmail].filter(Boolean).join("\n"));
  } else {
    pdf.paragraph("Leave section 3 blank: you are signing as the landlord.");
  }

  pdf.sectionTitle("4", "The rent", { mark: true });
  pdf.formField("4.1", "Current rent", `${formatMoney(c.currentRent)} ${per(c)}`, { note: "The tenancy period must be a month or less." });
  pdf.formField("4.2", "The tenancy started on", formatDate(c.tenancyStartDate));
  pdf.formField("4.3", "The most recent rent increase (if applicable) was on", c.lastIncreaseDate ? formatDate(c.lastIncreaseDate) : "", {
    note: c.lastIncreaseDate ? undefined : "No increase since the tenancy started: leave blank.",
  });
  pdf.formField("4.4", "Give the date of the first rent increase after 11 February 2003", c.firstIncreaseAfter2003Date ? formatDate(c.firstIncreaseAfter2003Date) : "", {
    note: c.firstIncreaseAfter2003Date ? "Used to decide whether 52 or 53 weeks must pass (Note A3)." : "If there has not been an increase since 11 February 2003, leave blank.",
  });
  pdf.formField("4.5", "The landlord is proposing a new rent of", `${formatMoney(c.proposedRent)} ${per(c)}`, { emphasis: true });
  pdf.formField("4.6", "The new rent will start on", formatDate(r.earliestStartDate), {
    emphasis: true,
    note: "The earliest date meeting all three rules in Note A, on a rent day. A later rent day is also fine.",
  });

  pdf.subheading("4.7  Charges included in the rent (per tenancy period)");
  const nil = c.billsIncludedInRent ? "" : "nil";
  pdf.table(
    ["Charge", "Existing charge", "Proposed new charge"],
    ["Council tax", "Water charges", "Electricity, gas or other fuel", "Communication services", "Fixed service charges"].map((label) => [label, nil, nil]),
    [215, 140, 140],
    { rowHeightMin: 22 },
  );
  pdf.small(
    c.billsIncludedInRent
      ? "Fill in each amount, or 'nil'. Only include charges paid within the rent, not ones the tenant pays separately. Only include service charges where the tenant agreed a fixed amount; never variable service charges (Note B)."
      : "You said no bills are included in the rent, so enter 'nil' in each box. If that is wrong, enter the amounts included in the rent (Note B).",
  );

  pdf.sectionTitle("4", "Signature (end of section 4)", { mark: true });
  pdf.subheading("Signed as");
  pdf.checkboxList([
    { label: "Landlord", checked: c.signatoryCapacity === "landlord" },
    { label: "Landlord's Agent", checked: c.signatoryCapacity === "agent" },
  ]);
  pdf.signatureBlock(["Signed", "Print name", "Date (day, month, year)"], { columns: 3 });
  pdf.small("Joint landlords: each sign in the additional signatures box, or agree that one landlord signs for all.");
  pdf.noteBox("Section 5 and the notes need nothing from you", "Section 5 (what the tenant should do next) and Notes A and B are pre-printed. Do not remove or alter them.", "info");
}

function writeEligibility(pdf: PackPdf, { r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Eligibility and date check");
  pdf.mark("3. Eligibility and date check");
  pdf.title("Eligibility and date check", `The checks behind your pack, using the rules reviewed on ${RULES_REVIEWED}. A clean result reflects your answers; it is not a guarantee.`);
  pdf.scoreBar(r.readinessScore, r.blockers.length, r.warnings.length);
  let n = 0;
  const next = () => `${++n}`;
  if (r.blockers.length) {
    pdf.sectionTitle(next(), "Fix before serving", { mark: true });
    for (const issue of r.blockers) pdf.noteBox(issue.title, `${issue.detail}${issue.fix ? `\n\nHow to fix: ${issue.fix}` : ""}`, "danger");
  }
  if (r.warnings.length) {
    pdf.sectionTitle(next(), "Check before serving", { mark: true });
    for (const issue of r.warnings) pdf.noteBox(issue.title, `${issue.detail}${issue.fix ? `\n\nWhat to do: ${issue.fix}` : ""}`, "warn");
  }
  pdf.sectionTitle(next(), "Full checklist", { mark: true });
  pdf.checklist(r.issues.map((issue) => ({ label: issue.title, status: statusFor(issue), detail: issue.detail })));

  pdf.sectionTitle(next(), "If the tenant challenges the rent", { mark: true });
  for (const line of [
    "The tenant can agree in writing with you to change or delay the increase, or refer the new rent to the First-tier Tribunal (Property Chamber).",
    `The tribunal must receive the application before the start date (${formatDate(r.earliestStartDate)}). The tenant should tell you if they apply.`,
    "The tribunal decides the rent the property could reasonably fetch on the open market on the same terms, and may consider its condition. The tenant will not have to pay more than the rent you proposed.",
    "The tenant does not have to pay the new rent until the tribunal decides. Keep evidence of comparable rents: listings, agent valuations and photos.",
  ]) {
    pdf.bullet(line);
  }
}

function writeService(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Service and next steps");
  pdf.mark("4. Covering letter, service record and next steps");
  pdf.title("Covering letter, service record and next steps");

  pdf.sectionTitle("1", "Covering letter (optional)", { mark: true });
  pdf.paragraph("You do not have to send a letter, but a short, neutral covering letter helps. Copy or adapt it:", { color: undefined });
  pdf.formField(
    "",
    "Letter",
    [
      `${formatDate(c.serviceDate)}`,
      `Dear ${c.tenantNames.join(" and ") || "tenant"},`,
      `Re: ${propertyLine(c)}`,
      `Please find enclosed a notice on Form 4A proposing a new rent of ${formatMoney(c.proposedRent)} ${per(c)}, starting on ${formatDate(r.earliestStartDate)}. Your current rent is ${formatMoney(c.currentRent)} ${per(c)}.`,
      "Section 5 of the form explains your options, including how to refer the rent to the First-tier Tribunal if you think it is above the market rate. If you have any questions, or if you are worried about paying, please contact me.",
      "Yours sincerely,",
      c.landlordName,
    ].join("\n\n"),
  );

  pdf.sectionTitle("2", "Record of service", { mark: true });
  pdf.paragraph(
    "Form 4A: you need to be able to evidence that you served the notice. If your written tenancy agreement sets out agreed methods of service, use one of those. Otherwise hand it over in person, leave it at the tenant's address, or send it by registered post.",
  );
  pdf.formField("", "Notice served on (tenant names)", c.tenantNames.join("\n"));
  pdf.checkboxList([
    { label: "Handed to the tenant in person", checked: c.serviceMethod === "hand" },
    { label: "Left at the tenant's address" },
    { label: "Registered post", checked: c.serviceMethod === "post" },
    { label: "Email (only if the written tenancy agreement lists it as an agreed method)", checked: c.serviceMethod === "email" },
  ]);
  pdf.subheading("Evidence kept");
  pdf.checkboxList([
    { label: "Photo of the notice being delivered, showing the door number" },
    { label: "Registered post receipt and tracking reference" },
    { label: "Witness name and contact details" },
    { label: "Copy of the email with time stamp and attachment" },
  ]);
  pdf.signatureBlock(["Date and time served", "Served by (print name)", "Signature", "Witness (if any)"]);

  pdf.sectionTitle("3", "Next steps", { mark: true });
  const steps: Array<[string, string]> = [
    ["Download the current Form 4A from GOV.UK", "Check the footer shows version 05.26 or later."],
    ["Complete it from the completion sheet", "Copy every answer, then sign and date it."],
    [`Serve it by ${formatDate(c.serviceDate)}`, `Serve every tenant. Service on a later date may move the start date: re-check before you serve.`],
    ["Keep proof of service", "Keep a copy of the signed form and your service evidence."],
    [`From ${formatDate(r.earliestStartDate)}`, "Collect the new rent if the tenant has not referred it to the tribunal or agreed a change with you in writing. Update any standing order request."],
    ["If the tenant refers it to the tribunal", "Reply to the application with your comparable evidence. The decided rent applies from the date of the tribunal's decision, not earlier."],
  ];
  steps.forEach(([title, detail], index) => pdf.numbered(index + 1, title, detail));
  pdf.noteBox(
    "Next increase",
    `You cannot use Form 4A again until at least 52 weeks after this increase takes effect: no earlier than ${formatDate(addDaysISO(r.earliestStartDate, 364))} (or 53 weeks if the Note A3 rule applies), and again only on a rent day.`,
    "info",
  );

  pdf.sectionTitle("4", "Official sources", { mark: true });
  for (const source of [
    "Assured tenancy forms (Form 4A): gov.uk/guidance/assured-tenancy-forms",
    "Rent increases for assured periodic tenancies: gov.uk/guidance/renting-out-your-property-guidance-for-landlords-and-letting-agents/rent-increases",
    "Apply for a market rent determination (tenant's route): gov.uk/guidance/apply-for-a-market-rent-determination",
    "Renters' Rights Act: an overview for landlords: gov.uk/guidance/renters-rights-act-an-overview-for-landlords",
  ]) {
    pdf.bullet(source);
  }
  pdf.spacer(6);
  pdf.small(`${site.name} is a document preparation service, not a law firm, and does not give legal advice. Rules reviewed ${RULES_REVIEWED}.`);
}

function coverFor(ctx: Ctx, title: string, subtitle: string) {
  const { order, c, r } = ctx;
  return {
    eyebrow: "Section 13 · Form 4A preparation",
    title,
    subtitle,
    details: [
      ["Prepared for", c.landlordName || order.email],
      ["Property", propertyLine(c)],
      ["Tenant(s)", c.tenantNames.join(", ")],
      ["Rent", `${formatMoney(c.currentRent)} → ${formatMoney(c.proposedRent)} ${per(c)}`.replace("→", "to")],
      ["Order", order.orderId],
    ] as Array<[string, string]>,
    keyDates: keyDates(c, r),
    status: overallStatus(r),
  };
}

async function single(ctx: Ctx, title: string, subtitle: string, write: (pdf: PackPdf, ctx: Ctx) => void, withCover: boolean) {
  const pdf = await PackPdf.create(title, ctx.meta);
  if (withCover) pdf.cover(coverFor(ctx, title, subtitle));
  write(pdf, ctx);
  return pdf.finish();
}

async function completePack(ctx: Ctx) {
  const pdf = await PackPdf.create("Complete pack", ctx.meta);
  pdf.cover(
    coverFor(ctx, "Rent increase pack", "Everything in one file: case summary, Form 4A completion sheet, date and eligibility check, covering letter, service record and next steps."),
  );
  pdf.reserveContents();
  writeOverview(pdf, ctx);
  writeSheet(pdf, ctx);
  writeEligibility(pdf, ctx);
  writeService(pdf, ctx);
  return pdf.finish();
}

export async function buildRentIncreaseDocuments(order: OrderRecord, c: RentIncreaseCase, r: RentIncreaseResult): Promise<StoredDocument[]> {
  const ctx: Ctx = { order, c, r, meta: docMeta(order) };
  const [complete, sheet, eligibility, service] = await Promise.all([
    completePack(ctx),
    single(
      ctx,
      "Form 4A completion sheet",
      "Case summary, the start-date calculation and a question-by-question completion sheet for Form 4A.",
      (pdf, x) => {
        writeOverview(pdf, x);
        writeSheet(pdf, x);
      },
      true,
    ),
    single(ctx, "Eligibility and date check", "", writeEligibility, false),
    single(ctx, "Service and next steps", "", writeService, false),
  ]);
  const pdf = (name: string, data: Uint8Array): StoredDocument => ({ name, contentType: "application/pdf", data: Buffer.from(data) });
  return [
    pdf("00-Complete-Form-4A-Pack.pdf", complete),
    pdf("01-Case-Summary-and-Form-4A-Completion-Sheet.pdf", sheet),
    pdf("02-Eligibility-and-Date-Check.pdf", eligibility),
    pdf("03-Covering-Letter-Service-Record-and-Next-Steps.pdf", service),
  ];
}
