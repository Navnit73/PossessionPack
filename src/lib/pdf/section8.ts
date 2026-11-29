import { PackPdf, type ChecklistItem, type DocMeta, type KeyDate } from "@/lib/pdf/builder";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import type { Issue, Section8Case, Section8Result } from "@/lib/legal/section8";
import { calculateRentArrearsThreshold, formatMoney } from "@/lib/legal/section8";
import { FORM_3A_BOXES } from "@/lib/legal/grounds";
import { groundWording, LEGAL_WORDING_SOURCE } from "@/lib/legal/ground-wording";
import { rentDueDates } from "@/lib/legal/rent-increase";
import { formatDate } from "@/lib/utils";
import { site } from "@/lib/site";

const RULES_REVIEWED = formatDate(site.lastReviewed);
const PACK_NAME = "Section 8 Notice Pack";

type Ctx = { order: OrderRecord; c: Section8Case; r: Section8Result; meta: DocMeta };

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

function propertyLine(c: Section8Case) {
  return [c.propertyAddress, c.postcode].filter((part) => part && part.trim()).join(", ");
}

function serviceMethodLabel(c: Section8Case) {
  if (c.serviceMethod === "hand") return "By hand";
  if (c.serviceMethod === "post") return "Registered post";
  return "Email (agreed in the tenancy)";
}

function statusFor(issue: Issue): ChecklistItem["status"] {
  if (issue.severity === "pass") return "pass";
  if (issue.severity === "warning") return "warn";
  return "fail";
}

function overallStatus(r: Section8Result) {
  if (r.blockers.length > 0) {
    return {
      tone: "danger" as const,
      label: `Do not serve yet: ${r.blockers.length} blocker${r.blockers.length === 1 ? "" : "s"} found`,
      detail: `${r.blockers.map((b) => b.title).join("; ")}. Each blocker could invalidate the notice or stop the court making an order. The validity checklist explains how to fix each one.`,
    };
  }
  if (r.warnings.length > 0) {
    return {
      tone: "warn" as const,
      label: `No blockers. ${r.warnings.length} point${r.warnings.length === 1 ? "" : "s"} to check before serving`,
      detail: "Warnings are not automatic failures, but a tenant or the court may raise them. Read the validity checklist and keep the evidence listed.",
    };
  }
  return {
    tone: "success" as const,
    label: "No blockers or warnings on the answers given",
    detail: "Keep the supporting documents listed in this pack. A clean check is based on your answers; it is not a guarantee of the court's decision.",
  };
}

function keyDates(c: Section8Case, r: Section8Result): KeyDate[] {
  return [
    {
      label: c.serviceMethod === "post" ? "Posted on" : "Served on",
      value: formatDate(c.serviceDate),
      note: c.serviceMethod === "post" ? `Treated as served ${formatDate(r.effectiveServiceDate)}` : serviceMethodLabel(c),
    },
    {
      label: "Form 3A question 2.1",
      value: formatDate(r.earliestCourtDate),
      note: `Earliest court date (${r.noticeLabel.toLowerCase()})`,
      highlight: true,
    },
    {
      label: "Notice lapses",
      value: formatDate(r.noticeValidUntil),
      note: "Issue court proceedings before this date",
    },
  ];
}

// --------------------------------------------------------------------------
// Writers: each writes one document's body into a PackPdf. They are used both
// for the individual PDFs and for the combined "complete pack".
// --------------------------------------------------------------------------

function writeOverview(pdf: PackPdf, { c, r }: Ctx) {
  pdf.setRunningTitle("Case summary");
  pdf.mark("1. Case summary");
  pdf.title(
    "Case summary",
    "Your answers, the notice-period calculation and the dates that matter, on one page. Read this first, then use the Form 3A completion sheet to fill in the official form.",
  );
  const status = overallStatus(r);
  pdf.noteBox(status.label, status.detail, status.tone);
  pdf.keyDates(keyDates(c, r));

  pdf.sectionTitle("A", "Parties and tenancy");
  pdf.kv(c.signatoryCapacity === "agent" ? "Agent" : "Landlord", c.landlordName, { strong: true });
  pdf.kv("Correspondence address", c.landlordAddress);
  pdf.kv("Property", propertyLine(c), { strong: true });
  pdf.kv(c.tenantNames.length === 1 ? "Tenant" : `Tenants (${c.tenantNames.length})`, c.tenantNames.join("\n"));
  pdf.kv("Tenancy started", formatDate(c.tenancyStartDate));
  pdf.kv("Rent", `${formatMoney(c.rentAmount)} ${c.rentFrequency}`);
  pdf.kv("Deposit", c.depositTaken ? (c.depositProtected ? "Taken and protected" : "Taken, NOT protected") : "None taken");
  pdf.kv("Service", `${serviceMethodLabel(c)} on ${formatDate(c.serviceDate)}`);

  pdf.sectionTitle("B", "Grounds and notice period");
  pdf.table(
    ["Ground", "What it covers", "Type", "Minimum notice"],
    r.selectedGrounds.map((ground) => [
      ground.id,
      groundWording[ground.id]?.officialTitle ?? ground.name,
      ground.type === "mandatory" ? "Mandatory" : "Discretionary",
      ground.notice.label,
    ]),
    [52, 240, 103, 100],
  );
  pdf.kv("Notice period used", r.noticeLabel, { strong: true });
  pdf.kv("Earliest court date (Q2.1)", formatDate(r.earliestCourtDate), { strong: true });
  pdf.kv("Notice usable until", `${formatDate(r.noticeValidUntil)} (12 months from service)`);
  if (r.arrears) {
    pdf.kv(
      "Arrears at service",
      `${formatMoney(r.arrears.amount)}${r.selectedGrounds.some((g) => g.id === "8") ? ` against a Ground 8 threshold of ${formatMoney(r.arrears.required)} (${r.arrears.basis}): ${r.arrears.met ? "met" : "NOT met"}` : ""}`,
    );
  }
  pdf.small(
    [
      "How the date is worked out: GOV.UK says the question 2.1 date must be the day after the notice period ends, counting from the day the notice is served; with several grounds, the longest period applies.",
      r.dateAdjustments.length
        ? r.dateAdjustments.join(" ")
        : r.asbImmediate
          ? "Ground 7A or 14 is included, so you may apply on the day you serve."
          : `Here, ${r.noticeLabel.toLowerCase()} from ${formatDate(r.effectiveServiceDate)} gives ${formatDate(r.earliestCourtDate)}.`,
      c.serviceMethod === "post" ? "Posted notices are treated as served two business days after posting (bank holidays not counted)." : "",
      "You may enter a later date, never an earlier one.",
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function writeForm3aSheet(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Form 3A completion sheet");
  pdf.mark("2. Form 3A completion sheet");
  pdf.title(
    "Form 3A completion sheet",
    "Each box below matches a question on the official Form 3A (version 05.26). Download the current form from GOV.UK, copy each answer into the matching question, then sign and date it. Do not serve this sheet instead of Form 3A.",
  );
  pdf.noteBox(
    "Use the right form",
    "Form 3A is for private landlords in England. Form 3 is for social landlords only. Older versions of Form 3 are not valid for notices served from 1 May 2026. Check the version code in the footer of the form (05.26 or later).",
    "warn",
  );

  pdf.sectionTitle("1", "The tenant(s) details", { mark: true });
  pdf.formField("1.1", "Full name(s) of tenant(s)", c.tenantNames.join("\n"), {
    note: "If it is a joint tenancy you must list all of the tenants, using the names on the tenancy agreement.",
  });
  pdf.formField("1.2", "Your landlord is seeking possession of the following property", [c.propertyAddress, c.postcode].filter(Boolean).join("\n"), {
    note: "The form splits this into first line, second line, town or city, county (optional) and postcode.",
  });

  pdf.sectionTitle("2", "Earliest date your landlord can apply to court", { mark: true });
  pdf.formField("2.1", "Your landlord cannot begin court proceedings for possession earlier than", formatDate(r.earliestCourtDate), {
    emphasis: true,
    note: r.dateAdjustments.length
      ? r.dateAdjustments.join(" ")
      : r.asbImmediate
        ? "Ground 7A or 14 is included, so GOV.UK says you may enter the date you serve the notice and apply to court immediately."
        : `The day after the ${r.noticeLabel.toLowerCase()} notice period ends, counted from ${formatDate(r.effectiveServiceDate)}. Re-calculate if you serve on a different date.`,
  });

  pdf.sectionTitle("3", "Latest date your landlord can apply to court", { mark: true });
  pdf.paragraph(
    `Nothing to fill in. The form states that the notice is valid for 12 months from the date of service. On your dates, that is ${formatDate(r.noticeValidUntil)}. A Breathing Space can extend this for rent arrears notices.`,
  );

  pdf.sectionTitle("4", "Landlord's reasons for asking you to leave", { mark: true });
  pdf.subheading("Question 4.1 (optional): tick the matching common reasons");
  const ticked = new Set(r.selectedGrounds.map((ground) => ground.form3aBox));
  pdf.checkboxList(FORM_3A_BOXES.map((label) => ({ label, checked: ticked.has(label) })));

  pdf.subheading("Question 4.2 (mandatory): full legal wording of each ground");
  pdf.paragraph(
    `Copy the wording below into question 4.2, exactly as written, for every ground you rely on. It is reproduced from ${LEGAL_WORDING_SOURCE}. GOV.UK also advises adding the short explanation shown above each ground. Do not rely on the name of the ground alone; incomplete or inaccurate wording can make the notice invalid. Continue on an extra sheet if needed.`,
  );
  for (const ground of r.selectedGrounds) {
    const wording = groundWording[ground.id];
    pdf.subheading(`Ground ${ground.id} – ${wording?.officialTitle ?? ground.name}`);
    if (wording) {
      pdf.quote("Explanation (GOV.UK)", wording.explanation);
      pdf.quote(`Legal wording – Ground ${ground.id}`, wording.legal);
    } else {
      pdf.small(`Copy the wording for Ground ${ground.id} from the GOV.UK legal-wording document.`);
    }
  }

  pdf.subheading("Question 4.3 (mandatory): your explanation for each ground");
  pdf.paragraph(
    "GOV.UK: write a heading for each ground you are using and explain in your own words why you believe you can use that ground, with as much evidence as possible. Your answers are set out below under the heading to use.",
  );
  for (const selection of c.grounds) {
    const ground = r.selectedGrounds.find((item) => item.id === selection.id);
    if (!ground) continue;
    const lines = [selection.particulars.trim() || "[Add the facts: what happened, when, amounts, and the evidence you hold.]"];
    if (["8", "10", "11"].includes(ground.id) && selection.arrearsAmount) {
      lines.push(
        `Rent is ${formatMoney(c.rentAmount)} payable ${c.rentFrequency}. At the date of service the arrears are ${formatMoney(selection.arrearsAmount)}.${ground.id === "8" && r.arrears ? ` This is at least ${r.arrears.basis.replace(/ \(.*\)/, "")} (${formatMoney(r.arrears.required)}).` : ""} A rent statement is attached.`,
      );
    }
    if (["7A", "14"].includes(ground.id) && c.asbEvidence.trim()) lines.push(c.asbEvidence.trim());
    pdf.formField(`4.3`, `Ground ${ground.id} – ${groundWording[ground.id]?.officialTitle ?? ground.name}`, lines.join("\n\n"));
  }
  if (c.additionalFacts.trim()) {
    pdf.formField("4.3", "Additional background (optional)", c.additionalFacts.trim());
  }

  pdf.sectionTitle("5", "Contact details of the landlord, licensor or agent", { mark: true });
  pdf.formField("5.1", "Signed", "", { minLines: 2, note: "Sign by hand or electronically. Joint landlords either each sign (additional signatures box) or agree that one signs for all." });
  pdf.subheading("5.2  I am the");
  pdf.checkboxList([
    { label: "Landlord", checked: c.signatoryCapacity === "landlord" },
    { label: "Agent", checked: c.signatoryCapacity === "agent" },
    { label: "Licensor", checked: false },
  ]);
  pdf.formField("5.3", "Date", "", { note: "The date you sign. Sign on or before the day you serve." });
  pdf.formField("5.4", "Name of landlord, licensor, or agent", c.landlordName);
  pdf.formField("5.5", "Address of landlord, licensor, or agent", c.landlordAddress);
  pdf.formField("5.6", "Phone number", c.landlordPhone || "", { note: c.landlordPhone ? undefined : "Optional. Leave blank or add a number." });
  pdf.formField("5.7", "Email", c.landlordEmail || "", {
    note: "If you give an email address, you agree that the tenant and the court may use it to serve documents on you.",
  });

  pdf.noteBox(
    "Section 6 needs nothing from you",
    "Section 6 (information for tenants) is pre-printed. Do not remove or alter any part of the form. Give each tenant a copy and keep the original with your proof of service.",
    "info",
  );
}

function writeValidity(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Validity and compliance checklist");
  pdf.mark("3. Validity and compliance checklist");
  pdf.title(
    "Validity and compliance checklist",
    "What you told us, checked against the post-1 May 2026 rules. A red result should be fixed, or reviewed by a solicitor, before you serve. A clean result is not a guarantee of the court's decision.",
  );
  pdf.scoreBar(r.readinessScore, r.blockers.length, r.warnings.length);

  let n = 0;
  const next = () => `${++n}`;
  if (r.blockers.length > 0) {
    pdf.sectionTitle(next(), "Fix before serving", { mark: true });
    for (const issue of r.blockers) pdf.noteBox(issue.title, `${issue.detail}${issue.fix ? `\n\nHow to fix: ${issue.fix}` : ""}`, "danger");
  }
  if (r.warnings.length > 0) {
    pdf.sectionTitle(next(), "Check before serving", { mark: true });
    for (const issue of r.warnings) pdf.noteBox(issue.title, `${issue.detail}${issue.fix ? `\n\nWhat to do: ${issue.fix}` : ""}`, "warn");
  }

  pdf.sectionTitle(next(), "Full checklist", { mark: true });
  pdf.checklist(r.issues.map((issue) => ({ label: issue.title, status: statusFor(issue), detail: issue.detail })));

  pdf.sectionTitle(next(), "Documents to have ready", { mark: true });
  pdf.paragraph("Tick each one as you file it with this pack. The court will expect to see most of these if the tenant defends the claim.");
  pdf.checkboxList([
    { label: "Signed tenancy agreement, and any renewals or variations" },
    ...(c.depositTaken ? [{ label: "Deposit protection certificate and prescribed information, with proof of when they were given" }] : []),
    { label: "Energy Performance Certificate (EPC) and proof it was given" },
    { label: "Current gas safety record (if there is a gas supply) and proof it was given" },
    { label: "Electrical installation condition report (EICR) and proof it was given" },
    ...(c.licensingRequired ? [{ label: "Property licence (HMO, additional or selective) and its conditions" }] : []),
    { label: "Renters' Rights Act Information Sheet 2026 (existing tenancies) or the written statement of terms (tenancies from 1 May 2026), with proof of service" },
    ...(r.arrears ? [{ label: "Rent statement from the start of the arrears to today, plus bank statements" }] : []),
    { label: "Evidence for each ground (see the evidence checklist)" },
    { label: "The signed Form 3A, a copy for each tenant, and proof of service (form N215 or your certificate)" },
  ]);
}

function writeEvidence(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Evidence and service");
  pdf.mark("4. Evidence, arrears schedule and service record");
  pdf.title(
    "Evidence, arrears schedule and service record",
    "The notice starts the process; the evidence wins the case. Use these pages to gather the documents for each ground and to record how and when you served the notice.",
  );

  pdf.sectionTitle("1", "Evidence checklist by ground", { mark: true });
  for (const ground of r.selectedGrounds) {
    pdf.subheading(ground.name);
    pdf.small(ground.plain);
    pdf.checkboxList(ground.evidence.map((label) => ({ label })));
    if (ground.warning) pdf.small(`Note: ${ground.warning}`);
  }

  if (r.arrears) {
    pdf.sectionTitle("2", "Rent arrears schedule", { mark: true });
    const due = rentDueDates(c.tenancyStartDate, c.rentFrequency, c.serviceDate, 12);
    pdf.paragraph(
      `The rent due dates below are worked out from the tenancy start date (${formatDate(c.tenancyStartDate)}) and the ${c.rentFrequency} rent of ${formatMoney(c.rentAmount)}, up to the service date. Fill in what was paid and the running balance from your bank statements. The final balance should match the arrears in your notice (${formatMoney(r.arrears.amount)}).`,
    );
    const rows = due.map((date) => [formatDate(date), formatMoney(c.rentAmount), "", "", ""]);
    while (rows.length < 8) rows.push(["", "", "", "", ""]);
    rows.push(["Total at service", "", "", formatMoney(r.arrears.amount), "Must match the notice"]);
    pdf.table(["Rent due date", "Rent due", "Amount paid", "Balance owed", "Notes (date paid, method)"], rows, [100, 78, 82, 90, 145], {
      rowHeightMin: 20,
      boldLastRow: true,
      align: ["left", "right", "right", "right", "left"],
    });
    if (r.selectedGrounds.some((g) => g.id === "8")) {
      pdf.noteBox(
        "Ground 8 is checked twice",
        `The arrears must be at least ${formatMoney(calculateRentArrearsThreshold(c.rentAmount, c.rentFrequency))} (${r.arrears.basis}) on the day you serve AND on the day of the hearing. Leave out any Universal Credit housing payment the tenant is entitled to but has not yet received. Update this schedule the week before the hearing.`,
        "warn",
      );
    }
  }

  pdf.sectionTitle(r.arrears ? "3" : "2", "Record of service", { mark: true });
  pdf.paragraph(
    "GOV.UK guidance: keep a record of how and when the notice was served. You can fill in the court's certificate of service, form N215, or write 'served by [your name] on [the date]' on your copy of the notice. Use the record below as well, and keep it with the original notice.",
  );
  pdf.formField("", "Notice served on (tenant names)", c.tenantNames.join("\n"));
  pdf.formField("", "Property", propertyLine(c));
  pdf.subheading("Method of service");
  pdf.checkboxList([
    { label: "Handed to the tenant in person (most reliable)", checked: c.serviceMethod === "hand" },
    { label: "Delivered to the property and put through the letterbox" },
    { label: "Registered post to the property", checked: c.serviceMethod === "post" },
    { label: "Email (only if the written tenancy agreement clearly allows it)", checked: c.serviceMethod === "email" },
    { label: "A method set out in the tenancy agreement's service clause (state which)" },
  ]);
  pdf.subheading("Evidence kept");
  pdf.checkboxList([
    { label: "Photo or video of the notice being delivered, showing the door number" },
    { label: "Registered post receipt and tracking reference" },
    { label: "Witness name, address and phone number" },
    { label: "Copy of the email sent, with time stamp and attachments" },
    { label: "Completed form N215 certificate of service" },
  ]);
  pdf.spacer(4);
  pdf.signatureBlock(["Date and time served", "Served by (print name)", "Signature", "Witness name and signature"]);
  pdf.noteBox(
    "Service is a common failure point",
    "Serve every tenant named on the tenancy agreement and give each a copy. Keep the original. If the tenancy agreement sets out how notices must be served, follow it. If in doubt, serve by hand with a witness.",
    "warn",
  );
}

function writeNextSteps(pdf: PackPdf, { c, r }: Ctx) {
  pdf.freshPage();
  pdf.setRunningTitle("Next steps and sources");
  pdf.mark("5. Next steps and sources");
  pdf.title("Next steps", "What happens after you serve. General information, not legal advice. Court timescales vary and the tenant can defend the claim.");

  pdf.sectionTitle("1", "Your timeline", { mark: true });
  pdf.table(
    ["When", "What to do"],
    [
      [`By ${formatDate(c.serviceDate)}`, "Copy the completion sheet onto the official Form 3A, sign it, and serve it on every tenant."],
      [formatDate(r.effectiveServiceDate), "Service date used for the calculation. Complete your service record the same day."],
      ["During the notice period", "Keep collecting evidence. Keep the rent statement up to date. Do not harass the tenant or try to force them out."],
      [formatDate(r.earliestCourtDate), "Earliest date you can apply to the county court if the tenant has not left."],
      [formatDate(r.noticeValidUntil), "Last date to start proceedings on this notice. After this, serve a fresh notice."],
    ],
    [130, 365],
  );

  pdf.sectionTitle("2", "Applying to court", { mark: true });
  const steps: Array<[string, string]> = [
    ["Check the notice period has ended", `Do not issue before ${formatDate(r.earliestCourtDate)}.`],
    [
      "Prepare the claim",
      "Possession claims on Section 8 grounds use claim form N5 with particulars of claim form N119. Rent arrears claims can often be made online through Possession Claim Online. Check the current forms and court fee on GOV.UK.",
    ],
    ["Attach the evidence", "A copy of the notice, proof of service, the tenancy agreement, the rent statement and the evidence for each ground."],
    ["Attend the hearing", "Bring an up-to-date rent statement. For Ground 8, the arrears must still meet the threshold on the day."],
    [
      "If an order is made",
      "If the tenant does not leave by the date in the order, apply for a warrant of possession. Only court enforcement agents (bailiffs) can carry out an eviction.",
    ],
  ];
  steps.forEach(([title, detail], index) => pdf.numbered(index + 1, title, detail));

  pdf.noteBox(
    "Never evict without a court order",
    "Do not change the locks, remove belongings, cut off utilities or pressure the tenant to leave. That can be a criminal offence and can lead to fines, rent repayment orders and compensation claims.",
    "danger",
  );

  if (r.arrears) {
    pdf.sectionTitle("3", "If the tenant pays or offers a payment plan", { mark: true });
    pdf.paragraph(
      "If the arrears drop below the Ground 8 threshold before the hearing, Ground 8 fails, but Grounds 10 and 11 can still be considered. On these discretionary grounds the judge decides whether possession is reasonable and may suspend the order on terms. Record every payment and keep the schedule current.",
    );
  }

  pdf.sectionTitle(r.arrears ? "4" : "3", "When to take legal advice", { mark: true });
  for (const item of [
    "You are unsure whether the tenancy is an assured tenancy, or it started before 1 May 2026 with unusual terms.",
    "You rely on Grounds 2, 4A, 6, 6B, 7, 7A or 9, or you are combining owner, sale or student grounds with other grounds.",
    "The tenant has made a repair complaint, the council is involved, or the property needs a licence it does not have.",
    "The deposit was protected late, never protected, or the prescribed information is missing.",
    "The tenant is vulnerable, has a disability, is in a Breathing Space, or has legal representation.",
    "The arrears are close to the Ground 8 threshold or the tenant is paying erratically.",
  ]) {
    pdf.bullet(item);
  }

  pdf.sectionTitle(r.arrears ? "5" : "4", "Official sources", { mark: true });
  for (const [label, url] of [
    ["Assured tenancy forms: Form 3A, legal wording and landlord guidance", "gov.uk/guidance/assured-tenancy-forms"],
    ["Renters' Rights Act: an overview for landlords", "gov.uk/guidance/renters-rights-act-an-overview-for-landlords"],
    ["Repossessing your privately rented property on or after 1 May 2026", "gov.uk/guidance/renting-out-your-property-guidance-for-landlords-and-letting-agents/repossessing-your-privately-rented-property-on-or-after-1-may-2026"],
    ["Certificate of service (form N215)", "gov.uk/government/publications/form-n215-certificate-of-service"],
    ["Possession Claim Online", "gov.uk/possession-claim-online-recover-property"],
    ["Housing Act 1988, Schedule 2 (grounds for possession)", "legislation.gov.uk/ukpga/1988/50/schedule/2"],
  ]) {
    pdf.bullet(`${label}: ${url}`);
  }
  pdf.spacer(6);
  pdf.small(
    `The ground wording in this pack is Crown copyright, reproduced from ${LEGAL_WORDING_SOURCE} under the Open Government Licence v3.0. Rules reviewed ${RULES_REVIEWED}. ${site.name} is a document preparation service, not a law firm, and does not give legal advice.`,
  );
}

// --------------------------------------------------------------------------

function coverFor(ctx: Ctx, title: string, subtitle: string) {
  const { order, c, r } = ctx;
  return {
    eyebrow: "Section 8 · Form 3A preparation",
    title,
    subtitle,
    details: [
      ["Prepared for", c.landlordName || order.email],
      ["Property", propertyLine(c)],
      ["Tenant(s)", c.tenantNames.join(", ")],
      ["Grounds", r.selectedGrounds.map((g) => `Ground ${g.id}`).join(", ") || "None selected"],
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
    coverFor(
      ctx,
      "Section 8 notice pack",
      "Everything in one file: case summary, Form 3A completion sheet with the official ground wording, validity checklist, evidence and service record, and next steps.",
    ),
  );
  pdf.reserveContents();
  writeOverview(pdf, ctx);
  writeForm3aSheet(pdf, ctx);
  writeValidity(pdf, ctx);
  writeEvidence(pdf, ctx);
  writeNextSteps(pdf, ctx);
  return pdf.finish();
}

/** The combined pack on its own, optionally watermarked (used to build the public sample). */
export async function buildSection8CompletePack(order: OrderRecord, c: Section8Case, r: Section8Result, watermark?: string): Promise<Uint8Array> {
  return completePack({ order, c, r, meta: { ...docMeta(order), watermark } });
}

export async function buildSection8Documents(order: OrderRecord, c: Section8Case, r: Section8Result): Promise<StoredDocument[]> {
  const ctx: Ctx = { order, c, r, meta: docMeta(order) };
  const [complete, sheet, validity, evidence, nextSteps] = await Promise.all([
    completePack(ctx),
    single(
      ctx,
      "Form 3A completion sheet",
      "Case summary and a question-by-question completion sheet for Form 3A, including the official legal wording for your grounds.",
      (pdf, x) => {
        writeOverview(pdf, x);
        writeForm3aSheet(pdf, x);
      },
      true,
    ),
    single(ctx, "Validity checklist", "", writeValidity, false),
    single(ctx, "Evidence and service", "", writeEvidence, false),
    single(ctx, "Next steps", "", writeNextSteps, false),
  ]);

  const pdf = (name: string, data: Uint8Array): StoredDocument => ({ name, contentType: "application/pdf", data: Buffer.from(data) });
  return [
    pdf("00-Complete-Section-8-Pack.pdf", complete),
    pdf("01-Case-Summary-and-Form-3A-Completion-Sheet.pdf", sheet),
    pdf("02-Validity-and-Compliance-Checklist.pdf", validity),
    pdf("03-Evidence-Arrears-Schedule-and-Service-Record.pdf", evidence),
    pdf("04-Next-Steps-and-Sources.pdf", nextSteps),
  ];
}
