import {
  addDaysISO,
  addMonthsISO,
  formatDate,
  isEnglandPostcode,
  parseISODate,
  todayISO,
} from "@/lib/utils";
import { getGround, type Ground, type GroundId } from "@/lib/legal/grounds";

export type RentFrequency = "monthly" | "weekly" | "fortnightly";
export type ServiceMethod = "hand" | "post" | "email";

export type GroundSelection = {
  id: GroundId;
  particulars: string;
  arrearsAmount?: number;
};

export type SignatoryCapacity = "landlord" | "agent";

export type Section8Case = {
  landlordName: string;
  landlordAddress: string;
  landlordPhone: string;
  landlordEmail: string;
  signatoryCapacity: SignatoryCapacity;
  propertyAddress: string;
  postcode: string;
  propertyInEngland: boolean;
  tenancyType: "assured" | "other";
  tenantNames: string[];
  tenancyStartDate: string;
  rentAmount: number;
  rentFrequency: RentFrequency;
  depositTaken: boolean;
  depositProtected: boolean;
  prescribedInfoGiven: boolean;
  epcGiven: boolean;
  gasSafetyGiven: boolean;
  eicrGiven: boolean;
  licensingRequired: boolean;
  licensingConfirmed: boolean;
  informationSheetGiven: boolean;
  writtenStatementGiven: boolean;
  retaliatoryComplaint: boolean;
  serviceDate: string;
  serviceMethod: ServiceMethod;
  emailServiceAgreed: boolean;
  grounds: GroundSelection[];
  additionalFacts: string;
  studentHmo: boolean;
  studentNoticeGiven: boolean;
  asbEvidence: string;
  breathingSpace: boolean;
};

export type IssueSeverity = "blocker" | "warning" | "pass";

export type Issue = {
  id: string;
  severity: IssueSeverity;
  title: string;
  detail: string;
  fix?: string;
};

export type ArrearsCheck = {
  amount: number;
  required: number;
  met: boolean;
  basis: string;
};

export type Section8Result = {
  selectedGrounds: Ground[];
  noticeKind: "immediate" | "days" | "months";
  noticeLabel: string;
  noticeDays: number;
  earliestCourtDate: string;
  /** Plain-English reasons the question 2.1 date was moved later than the minimum notice period. */
  dateAdjustments: string[];
  /** Date the notice is treated as served. Same as serviceDate except for post, where 2 business days are added. */
  effectiveServiceDate: string;
  noticeValidUntil: string;
  first12MonthsEnd: string;
  issues: Issue[];
  blockers: Issue[];
  warnings: Issue[];
  passes: Issue[];
  readinessScore: number;
  arrears: ArrearsCheck | null;
  asbImmediate: boolean;
};

export function emptySection8Case(): Section8Case {
  return {
    landlordName: "",
    landlordAddress: "",
    landlordPhone: "",
    landlordEmail: "",
    signatoryCapacity: "landlord",
    propertyAddress: "",
    postcode: "",
    propertyInEngland: true,
    tenancyType: "assured",
    tenantNames: [""],
    tenancyStartDate: "",
    rentAmount: 0,
    rentFrequency: "monthly",
    depositTaken: true,
    depositProtected: true,
    prescribedInfoGiven: true,
    epcGiven: true,
    gasSafetyGiven: true,
    eicrGiven: true,
    licensingRequired: false,
    licensingConfirmed: false,
    informationSheetGiven: true,
    writtenStatementGiven: true,
    retaliatoryComplaint: false,
    serviceDate: todayISO(),
    serviceMethod: "hand",
    emailServiceAgreed: false,
    grounds: [],
    additionalFacts: "",
    studentHmo: false,
    studentNoticeGiven: false,
    asbEvidence: "",
    breathingSpace: false,
  };
}

/** Add business days (Mon–Fri). Bank holidays are not modelled, so the caller should keep a margin. */
export function addBusinessDaysISO(value: string, days: number): string {
  let current = value;
  let added = 0;
  while (added < days) {
    current = addDaysISO(current, 1);
    const weekday = parseISODate(current).getDay();
    if (weekday !== 0 && weekday !== 6) added += 1;
  }
  return current;
}

const ARREARS_GROUNDS: GroundId[] = ["8", "10", "11"];
const ASB_GROUNDS: GroundId[] = ["7A", "14"];

export function calculateRentArrearsThreshold(rentAmount: number, frequency: RentFrequency): number {
  if (frequency === "weekly") return roundMoney(rentAmount * 13);
  if (frequency === "fortnightly") return roundMoney(rentAmount * 6.5);
  return roundMoney(rentAmount * 3);
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function laterDate(a: string, b: string): string {
  return a > b ? a : b;
}

function addIssue(list: Issue[], issue: Issue) {
  list.push(issue);
}

export function calculateSection8(input: Section8Case): Section8Result {
  const c: Section8Case = {
    ...emptySection8Case(),
    ...input,
    tenantNames: input.tenantNames.map((name) => name.trim()).filter(Boolean),
    grounds: input.grounds.filter((ground) => Boolean(getGround(ground.id))),
  };

  const issues: Issue[] = [];
  const serviceDate = c.serviceDate || todayISO();
  const tenancyStart = c.tenancyStartDate || serviceDate;
  const first12MonthsEnd = addMonthsISO(tenancyStart, 12);

  const selectedGrounds = c.grounds
    .map((selection) => getGround(selection.id))
    .filter((ground): ground is Ground => Boolean(ground));

  // ---- Core case checks -------------------------------------------------
  if (!c.propertyInEngland) {
    addIssue(issues, {
      id: "england",
      severity: "blocker",
      title: "Property is not in England",
      detail:
        "This product only covers assured tenancies in England. Wales, Scotland and Northern Ireland use different notices and rules.",
      fix: "Do not serve an English Section 8 notice outside England. Take local advice.",
    });
  } else {
    addIssue(issues, {
      id: "england",
      severity: "pass",
      title: "England confirmed",
      detail: "The property is in England, so the Renters' Rights Act 2025 route applies.",
    });
  }

  if (c.tenancyType !== "assured") {
    addIssue(issues, {
      id: "tenancy-type",
      severity: "blocker",
      title: "Tenancy is not an assured tenancy",
      detail:
        "Section 8 only applies to assured tenancies. Excluded tenancies, licences and company lets need a different route.",
      fix: "Check the tenancy agreement and take legal advice before serving anything.",
    });
  }

  if (c.tenantNames.length === 0) {
    addIssue(issues, {
      id: "tenants",
      severity: "blocker",
      title: "No tenant names entered",
      detail: "The notice must name every tenant on the tenancy agreement.",
      fix: "Add the full legal name of every tenant, exactly as it appears on the agreement.",
    });
  } else {
    addIssue(issues, {
      id: "tenants",
      severity: "pass",
      title: `${c.tenantNames.length} tenant${c.tenantNames.length === 1 ? "" : "s"} named`,
      detail: "Every tenant must be served. Check the names match the tenancy agreement exactly.",
    });
  }

  if (!c.propertyAddress.trim()) {
    addIssue(issues, {
      id: "address",
      severity: "blocker",
      title: "Property address is missing",
      detail: "The notice must include the full property address, including the postcode.",
      fix: "Add the full address before generating the pack.",
    });
  }

  if (!isEnglandPostcode(c.postcode)) {
    addIssue(issues, {
      id: "postcode",
      severity: "warning",
      title: "Postcode could not be validated",
      detail: "Check the postcode is complete and in the standard UK format.",
      fix: "Re-enter the postcode, for example SW1A 1AA.",
    });
  }

  if (!c.tenancyStartDate) {
    addIssue(issues, {
      id: "start-date",
      severity: "blocker",
      title: "Tenancy start date is missing",
      detail: "The start date drives the first-12-months rules and the rent-increase checks.",
      fix: "Add the date the tenancy started.",
    });
  }

  if (serviceDate < tenancyStart) {
    addIssue(issues, {
      id: "service-before-start",
      severity: "blocker",
      title: "Service date is before the tenancy started",
      detail: "A Section 8 notice cannot be served before the tenancy exists.",
      fix: "Check the tenancy start date and the date you will serve.",
    });
  }

  if (serviceDate > todayISO()) {
    addIssue(issues, {
      id: "future-service",
      severity: "warning",
      title: "Service date is in the future",
      detail: "The dates in the pack assume service on the date entered. If you serve later, re-run the pack.",
      fix: "Enter the date you actually served, or will serve, the notice.",
    });
  }

  // ---- Grounds ----------------------------------------------------------
  if (selectedGrounds.length === 0) {
    addIssue(issues, {
      id: "grounds",
      severity: "blocker",
      title: "No possession ground selected",
      detail: "A Section 8 notice must rely on at least one ground in Schedule 2 of the Housing Act 1988.",
      fix: "Choose the ground that fits your facts. If none fits, do not serve a Section 8 notice.",
    });
  }

  for (const ground of selectedGrounds) {
    const selection = c.grounds.find((item) => item.id === ground.id);
    const particulars = selection?.particulars?.trim() ?? "";

    if (ground.id === "4A" && (!c.studentHmo || !c.studentNoticeGiven)) {
      addIssue(issues, {
        id: "ground-4a-conditions",
        severity: "blocker",
        title: "Ground 4A conditions are not met",
        detail:
          "Ground 4A requires a student HMO let to full-time students on a joint contract, plus the required notice at the start of the tenancy.",
        fix: "Check the tenancy and the pre-tenancy notice. If either is missing, do not rely on Ground 4A.",
      });
    }

    if (["2", "6", "6B", "7", "9"].includes(ground.id)) {
      addIssue(issues, {
        id: `ground-${ground.id}-advice`,
        severity: "warning",
        title: `${ground.name} is fact-specific`,
        detail: "This ground is unusual and the evidence requirements are strict.",
        fix: "Take legal advice before serving this notice.",
      });
    }

    if (["12", "13", "15", "17"].includes(ground.id) && particulars.length < 20) {
      addIssue(issues, {
        id: `ground-${ground.id}-particulars`,
        severity: "warning",
        title: `Add more detail for ${ground.name}`,
        detail: "The notice needs specific facts: what happened, when, and what evidence you hold.",
        fix: "Add dates, amounts and a short chronology.",
      });
    }

    if (["7A", "14"].includes(ground.id) && c.asbEvidence.trim().length < 20) {
      addIssue(issues, {
        id: `ground-${ground.id}-evidence`,
        severity: "warning",
        title: `Add antisocial behaviour evidence for ${ground.name}`,
        detail: "A court will expect a dated incident log and supporting evidence.",
        fix: "Add incidents, dates, witnesses and any police or council references.",
      });
    }

    if (ground.reletRestriction) {
      addIssue(issues, {
        id: `ground-${ground.id}-relet`,
        severity: "warning",
        title: "Re-letting restriction applies",
        detail: ground.reletRestriction,
        fix: "Plan for the 12-month restriction before relying on this ground.",
      });
    }
  }

  if (
    selectedGrounds.some((ground) => ["1", "1A", "4A"].includes(ground.id)) &&
    selectedGrounds.some((ground) => !["1", "1A", "4A"].includes(ground.id))
  ) {
    addIssue(issues, {
      id: "mixed-grounds",
      severity: "warning",
      title: "You are mixing owner/sale/student grounds with other grounds",
      detail:
        "Grounds 1, 1A and 4A have their own rules and re-letting restrictions. Mixing them can make the claim harder to manage.",
      fix: "Consider serving separate notices or taking advice before mixing these grounds.",
    });
  }

  // ---- Arrears / Ground 8 ----------------------------------------------
  let arrears: ArrearsCheck | null = null;
  const ground8 = c.grounds.find((ground) => ground.id === "8");
  const arrearsSelections = c.grounds.filter((ground) => ARREARS_GROUNDS.includes(ground.id));
  if (arrearsSelections.length > 0) {
    const amount = Math.max(0, ...arrearsSelections.map((ground) => Number(ground.arrearsAmount ?? 0) || 0));
    const required = calculateRentArrearsThreshold(c.rentAmount, c.rentFrequency);
    const basis =
      c.rentFrequency === "monthly"
        ? "3 × monthly rent"
        : c.rentFrequency === "weekly"
          ? "13 × weekly rent"
          : "13 weeks' rent (6.5 × fortnightly rent)";
    arrears = { amount, required, met: amount >= required, basis };

    if (ground8 && !arrears.met) {
      addIssue(issues, {
        id: "ground-8-threshold",
        severity: "blocker",
        title: "Ground 8 arrears threshold is not met",
        detail: `The threshold is ${basis}: ${formatMoney(required)}. You entered ${formatMoney(amount)}.`,
        fix: "Do not rely on Ground 8 until the arrears reach the threshold. You may still consider Grounds 10 and 11.",
      });
    } else if (ground8 && arrears.met) {
      addIssue(issues, {
        id: "ground-8-threshold",
        severity: "pass",
        title: "Ground 8 threshold met at the date entered",
        detail: `Arrears of ${formatMoney(amount)} meet the ${formatMoney(required)} threshold (${basis}).`,
      });
      addIssue(issues, {
        id: "ground-8-hearing",
        severity: "warning",
        title: "Ground 8 must still be met at the hearing",
        detail:
          "If the tenant pays enough to bring the arrears below the threshold before the hearing, the mandatory ground fails. Universal Credit housing payments that are due to the tenant but not yet received are ignored when counting the arrears.",
        fix: "Plead Grounds 10 and 11 as fallback grounds, keep the rent statement up to date, and check whether any arrears relate to a Universal Credit payment the tenant has not yet received.",
      });
    }

    if (!ground8 && c.grounds.some((ground) => ground.id === "10") && amount <= 0) {
      addIssue(issues, {
        id: "arrears-amount",
        severity: "warning",
        title: "Arrears amount is missing",
        detail: "Grounds 10 and 11 need a clear arrears figure and payment history.",
        fix: "Add the amount owed and prepare a rent statement.",
      });
    }
  }

  if (arrearsSelections.length > 0 && c.breathingSpace) {
    addIssue(issues, {
      id: "breathing-space",
      severity: "blocker",
      title: "Tenant is in a Breathing Space",
      detail:
        "While a tenant is in a Breathing Space (Debt Respite Scheme), you must not serve a notice relying on rent arrears grounds (8, 10 or 11) unless a court has given permission.",
      fix: "Wait until you are notified that the Breathing Space has ended, or contact the named debt adviser. Non-arrears grounds are not affected.",
    });
  }

  // ---- Compliance blockers ---------------------------------------------
  // Since 1 May 2026 the deposit bar (Housing Act 2004 s.215, as amended) applies to every
  // ground except the antisocial behaviour grounds 7A and 14.
  const asbOnly = selectedGrounds.length > 0 && selectedGrounds.every((ground) => ASB_GROUNDS.includes(ground.id));
  const depositSeverity: IssueSeverity = asbOnly ? "warning" : "blocker";
  const depositBarNote = asbOnly
    ? " Grounds 7A and 14 are exempt from this bar, but the tenant can still claim a penalty of up to three times the deposit."
    : " The bar applies to every ground except 7A and 14.";
  if (c.depositTaken) {
    if (!c.depositProtected) {
      addIssue(issues, {
        id: "deposit-protection",
        severity: depositSeverity,
        title: "Deposit is not protected",
        detail: `The court cannot make a possession order while a deposit is unprotected in a government-approved scheme.${depositBarNote}`,
        fix: "Protect the deposit and serve the prescribed information before serving the notice, or return the deposit. Take advice if the deposit was never protected.",
      });
    } else {
      addIssue(issues, {
        id: "deposit-protection",
        severity: "pass",
        title: "Deposit protected",
        detail:
          "The deposit is recorded as protected in a government-approved scheme. If it was protected after the 30-day deadline, the possession bar is lifted, but the tenant can still claim one to three times the deposit. A deposit taken as something other than money must be returned before any possession order can be made.",
      });
    }

    if (!c.prescribedInfoGiven) {
      addIssue(issues, {
        id: "prescribed-info",
        severity: depositSeverity,
        title: "Deposit prescribed information not given",
        detail: `The prescribed information must be given within 30 days of receiving the deposit. Until it is given, the court cannot make a possession order.${depositBarNote}`,
        fix: "Serve the prescribed information now and keep proof. Take advice before serving the notice.",
      });
    } else {
      addIssue(issues, {
        id: "prescribed-info",
        severity: "pass",
        title: "Prescribed information recorded as given",
        detail: "Keep a copy of the prescribed information and proof of when it was served.",
      });
    }
  } else {
    addIssue(issues, {
      id: "deposit-protection",
      severity: "pass",
      title: "No deposit taken",
      detail: "The deposit-protection bar does not apply if no deposit was taken. Holding deposits that were refunded or applied to the deposit do not count.",
    });
  }

  if (!c.epcGiven) {
    addIssue(issues, {
      id: "epc",
      severity: "warning",
      title: "EPC not recorded as given",
      detail: "A valid EPC must be given to the tenant at the start of the tenancy. A missing EPC is a compliance breach that a tenant or court may raise.",
      fix: "Obtain a valid EPC and give a copy to the tenant before serving.",
    });
  } else {
    addIssue(issues, {
      id: "epc",
      severity: "pass",
      title: "EPC recorded as given",
      detail: "Keep a copy of the EPC and proof it was given.",
    });
  }

  if (!c.gasSafetyGiven) {
    addIssue(issues, {
      id: "gas",
      severity: "warning",
      title: "Gas safety record not recorded as given",
      detail: "Where there is a gas installation, a current CP12 must be given to the tenant.",
      fix: "Obtain the current gas safety record and give a copy to the tenant.",
    });
  } else {
    addIssue(issues, {
      id: "gas",
      severity: "pass",
      title: "Gas safety record recorded as given",
      detail: "Keep the CP12 and proof of service.",
    });
  }

  if (!c.eicrGiven) {
    addIssue(issues, {
      id: "eicr",
      severity: "warning",
      title: "EICR not recorded as given",
      detail: "A valid electrical installation condition report (renewed at least every 5 years) must be given to the tenant.",
      fix: "Obtain a valid EICR and give a copy to the tenant.",
    });
  } else {
    addIssue(issues, {
      id: "eicr",
      severity: "pass",
      title: "EICR recorded as given",
      detail: "Keep the EICR and proof of service.",
    });
  }

  if (c.licensingRequired && !c.licensingConfirmed) {
    addIssue(issues, {
      id: "licensing",
      severity: "warning",
      title: "Property licensing not confirmed",
      detail: "If the property needs a selective, additional or HMO licence, letting without one is an offence and exposes you to rent repayment orders and penalties.",
      fix: "Check the council's licensing scheme and confirm the licence is in place.",
    });
  } else if (c.licensingRequired && c.licensingConfirmed) {
    addIssue(issues, {
      id: "licensing",
      severity: "pass",
      title: "Property licence confirmed",
      detail: "Keep the licence and any conditions with the pack.",
    });
  }

  if (!c.informationSheetGiven) {
    addIssue(issues, {
      id: "information-sheet",
      severity: "warning",
      title: "Renters' Rights Act Information Sheet not recorded as given",
      detail:
        "For tenancies with a written agreement made before 1 May 2026, landlords had to give the Renters' Rights Act Information Sheet 2026 to every tenant by 31 May 2026. Failing to do so can lead to a fine.",
      fix: "Serve the Information Sheet on every tenant and keep proof.",
    });
  } else {
    addIssue(issues, {
      id: "information-sheet",
      severity: "pass",
      title: "Information Sheet recorded as given",
      detail: "Keep a copy and proof of service.",
    });
  }

  if (c.tenancyStartDate >= "2026-05-01" && !c.writtenStatementGiven) {
    addIssue(issues, {
      id: "written-statement",
      severity: "warning",
      title: "Written statement of terms not recorded as given",
      detail:
        "For tenancies created on or after 1 May 2026, the prescribed written information must be given before the tenancy is agreed.",
      fix: "Give the written information now and keep proof. Take advice if the tenancy has already started.",
    });
  }

  if (c.retaliatoryComplaint) {
    addIssue(issues, {
      id: "retaliatory",
      severity: "warning",
      title: "Possible retaliatory eviction issue",
      detail:
        "If the tenant has made a relevant repair complaint and the council has served an improvement notice, a Section 8 notice may be restricted.",
      fix: "Take legal advice before serving. Keep the repair complaint and council correspondence.",
    });
  }

  if (c.serviceMethod === "email" && !c.emailServiceAgreed) {
    addIssue(issues, {
      id: "email-service",
      severity: "warning",
      title: "Email service not agreed in the tenancy",
      detail: "GOV.UK guidance says only serve by email if the written tenancy agreement is clear that email is an agreed method of service.",
      fix: "Hand it to the tenant in person, deliver it to the property, or use registered post.",
    });
  }

  // ---- Notice calculation ----------------------------------------------
  // Posted notices are not served on the day of posting. Use the second business day after
  // posting (the CPR 6.26 deemed-service convention) so the date on the form is never too early.
  const effectiveServiceDate = c.serviceMethod === "post" ? addBusinessDaysISO(serviceDate, 2) : serviceDate;
  if (c.serviceMethod === "post") {
    addIssue(issues, {
      id: "postal-service",
      severity: "pass",
      title: "Postal service buffer applied",
      detail: `You chose post. The dates assume the notice is served two business days after posting (${formatDate(effectiveServiceDate)}). There is no fixed statutory rule for when a posted Section 8 notice is served, so check the tracking: if it was delivered later, the date at question 2.1 must still be a full notice period after delivery. Hand delivery avoids this uncertainty.`,
    });
  }
  const asbImmediate = selectedGrounds.some((ground) => ["7A", "14"].includes(ground.id));
  const monthGrounds = selectedGrounds.filter((ground) => ground.notice.kind === "months");
  const dayGrounds = selectedGrounds.filter((ground) => ground.notice.kind === "days");
  const maxMonths = Math.max(0, ...monthGrounds.map((ground) => (ground.notice.kind === "months" ? ground.notice.months : 0)));
  const maxDays = Math.max(0, ...dayGrounds.map((ground) => (ground.notice.kind === "days" ? ground.notice.days : 0)));

  let noticeKind: Section8Result["noticeKind"] = "immediate";
  let noticeLabel = "Immediate";
  let noticeDays = 0;
  let earliestCourtDate = effectiveServiceDate;

  if (selectedGrounds.length > 0 && !asbImmediate) {
    if (maxMonths > 0) {
      noticeKind = "months";
      noticeLabel = `${maxMonths} month${maxMonths === 1 ? "" : "s"}`;
      noticeDays = maxMonths * 30;
      earliestCourtDate = addMonthsISO(effectiveServiceDate, maxMonths);
    } else if (maxDays > 0) {
      noticeKind = "days";
      noticeLabel = `${maxDays / 7} week${maxDays / 7 === 1 ? "" : "s"}`;
      noticeDays = maxDays;
      earliestCourtDate = addDaysISO(effectiveServiceDate, maxDays);
    }
  } else if (asbImmediate) {
    noticeKind = "immediate";
    noticeLabel = "Immediate (ASB ground included)";
    noticeDays = 0;
    earliestCourtDate = effectiveServiceDate;
    addIssue(issues, {
      id: "asb-immediate",
      severity: "warning",
      title: "An antisocial behaviour ground is included",
      detail:
        "GOV.UK guidance: if Ground 7A or 14 is included, you can apply to court on the day you serve the notice, even if you also use grounds that normally need longer notice. You can enter the service date at question 2.1.",
      fix: "The court must still be satisfied on each ground. Keep a dated incident log and take advice before issuing.",
    });
  }

  if (maxMonths > 0 && maxDays > 0 && !asbImmediate) {
    const monthDate = addMonthsISO(effectiveServiceDate, maxMonths);
    const dayDate = addDaysISO(effectiveServiceDate, maxDays);
    earliestCourtDate = laterDate(monthDate, dayDate);
  }

  if (selectedGrounds.length === 0) {
    earliestCourtDate = effectiveServiceDate;
    noticeLabel = "Not calculated";
  }

  const noticeValidUntil = addMonthsISO(serviceDate, 12);

  // ---- "Relevant date" adjustments --------------------------------------
  // For Grounds 1, 1A and 4A the statutory test is applied at the "relevant date", which for a
  // served notice is the date specified in it (Form 3A question 2.1) - Explanatory Notes to the
  // RRA 2025; GOV.UK legal-wording explanations; Shelter Legal. A later date is always allowed,
  // so we move the 2.1 date rather than refuse the notice.
  const dateAdjustments: string[] = [];
  if (selectedGrounds.some((ground) => !ground.first12Months) && c.tenancyStartDate) {
    const anniversary = first12MonthsEnd;
    const names = selectedGrounds.filter((ground) => !ground.first12Months).map((ground) => `Ground ${ground.id}`).join(" and ");
    if (earliestCourtDate < anniversary) {
      dateAdjustments.push(
        `${names}: the tenancy must have begun at least 1 year before the date at question 2.1, so the date is moved from ${formatDate(earliestCourtDate)} to the first anniversary of the tenancy, ${formatDate(anniversary)}.`,
      );
      earliestCourtDate = anniversary;
      addIssue(issues, {
        id: "first-year-date",
        severity: "pass",
        title: "Question 2.1 date moved to the tenancy's first anniversary",
        detail: `${names} cannot be relied on with a date in the first year of the tenancy. You can serve now, but the date at question 2.1 is set to ${formatDate(anniversary)}.`,
      });
    } else {
      addIssue(issues, {
        id: "first-year-date",
        severity: "pass",
        title: "First-year rule met",
        detail: `The question 2.1 date (${formatDate(earliestCourtDate)}) is on or after the first anniversary of the tenancy (${formatDate(anniversary)}).`,
      });
    }
  }
  if (selectedGrounds.some((ground) => ground.id === "4A")) {
    const date = parseISODate(earliestCourtDate);
    const month = date.getMonth() + 1;
    if (month < 6 || month > 9) {
      const year = month < 6 ? date.getFullYear() : date.getFullYear() + 1;
      const june = `${year}-06-01`;
      dateAdjustments.push(
        `Ground 4A: the date at question 2.1 must fall between 1 June and 30 September, so it is moved from ${formatDate(earliestCourtDate)} to ${formatDate(june)}.`,
      );
      earliestCourtDate = june;
    }
    if (earliestCourtDate > noticeValidUntil) {
      addIssue(issues, {
        id: "ground-4a-window",
        severity: "blocker",
        title: "Ground 4A window falls after the notice lapses",
        detail: `The next 1 June–30 September window starts after ${formatDate(noticeValidUntil)}, when this notice stops being usable.`,
        fix: "Serve the notice later, so that the 4-month period ends between 1 June and 30 September.",
      });
    }
  }
  if (asbImmediate && dateAdjustments.length > 0) {
    addIssue(issues, {
      id: "asb-date-conflict",
      severity: "warning",
      title: "Mixing antisocial behaviour grounds with Ground 1, 1A or 4A",
      detail:
        "Ground 7A or 14 would let you apply immediately, but the date needed for Ground 1, 1A or 4A is later. One notice can only show one date at question 2.1.",
      fix: "Consider serving separate notices, and take legal advice.",
    });
  }
  if (serviceDate < addMonthsISO(todayISO(), -12)) {
    addIssue(issues, {
      id: "expired",
      severity: "warning",
      title: "This service date is more than 12 months ago",
      detail: "A Section 8 notice can only be used to start proceedings within 12 months of service.",
      fix: "Serve a fresh notice if you have not already issued proceedings.",
    });
  }

  // ---- Readiness score --------------------------------------------------
  const blockers = issues.filter((issue) => issue.severity === "blocker");
  const warnings = issues.filter((issue) => issue.severity === "warning");
  const passes = issues.filter((issue) => issue.severity === "pass");
  const readinessScore = Math.max(0, Math.min(100, 100 - blockers.length * 22 - warnings.length * 6));

  return {
    selectedGrounds,
    noticeKind,
    noticeLabel,
    noticeDays,
    earliestCourtDate,
    dateAdjustments,
    effectiveServiceDate,
    noticeValidUntil,
    first12MonthsEnd,
    issues,
    blockers,
    warnings,
    passes,
    readinessScore,
    arrears,
    asbImmediate,
  };
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(value || 0);
}

export function groundParticulars(input: Section8Case): Array<{ ground: Ground; particulars: string }> {
  return input.grounds
    .map((selection) => {
      const ground = getGround(selection.id);
      if (!ground) return null;
      const extra =
        ARREARS_GROUNDS.includes(selection.id) && selection.arrearsAmount
          ? `\nArrears at the date of service: ${formatMoney(selection.arrearsAmount)}.`
          : "";
      return { ground, particulars: `${selection.particulars}${extra}`.trim() };
    })
    .filter((item): item is { ground: Ground; particulars: string } => Boolean(item));
}

export function evidenceForGrounds(input: Section8Case): string[] {
  const selected = input.grounds.map((selection) => getGround(selection.id)).filter(Boolean) as Ground[];
  return Array.from(new Set(selected.flatMap((ground) => ground.evidence)));
}
