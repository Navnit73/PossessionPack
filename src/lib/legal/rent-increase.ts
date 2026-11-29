import { addDaysISO, addMonthsISO, formatDate, isEnglandPostcode, parseISODate, todayISO } from "@/lib/utils";
import type { Issue, SignatoryCapacity } from "@/lib/legal/section8";
import type { RentFrequency, ServiceMethod } from "@/lib/legal/section8";
import { addBusinessDaysISO } from "@/lib/legal/section8";

/**
 * Form 4A (Housing Act 1988 s.13(2), as amended) — rules from Note A of the May 2026 form:
 *  A2  the notice must be served at least two months before the new rent starts;
 *  A3  the first increase cannot start until 52 weeks after the tenancy began; later increases
 *      need 52 weeks since the previous increase, or 53 weeks if 52 would put the date more than
 *      6 days before the anniversary of the first increase after 11 February 2003 (question 4.4);
 *  A4  the new rent must start at the beginning of a tenancy period.
 */

export type RentIncreaseCase = {
  landlordName: string;
  landlordAddress: string;
  landlordPhone: string;
  landlordEmail: string;
  signatoryCapacity: SignatoryCapacity;
  propertyAddress: string;
  postcode: string;
  propertyInEngland: boolean;
  tenantNames: string[];
  tenancyStartDate: string;
  currentRent: number;
  rentFrequency: RentFrequency;
  lastIncreaseDate: string;
  /** Form 4A question 4.4: date of the first rent increase after 11 February 2003, if any. */
  firstIncreaseAfter2003Date: string;
  /** Whether council tax, water, fuel, communications or fixed service charges are included in the rent (question 4.7). */
  billsIncludedInRent: boolean;
  proposedRent: number;
  serviceDate: string;
  serviceMethod: ServiceMethod;
  emailServiceAgreed: boolean;
};

export type RentIncreaseResult = {
  earliestStartDate: string;
  /** Latest of the statutory minimum dates, before aligning to the start of a tenancy period. */
  earliestBeforeAlignment: string;
  effectiveServiceDate: string;
  earliestByNotice: string;
  earliestByTenancy: string;
  earliestByLastIncrease: string | null;
  fiftyThreeWeekRule: boolean;
  issues: Issue[];
  blockers: Issue[];
  warnings: Issue[];
  passes: Issue[];
  readinessScore: number;
  increaseAmount: number;
  increasePercent: number;
};

export function emptyRentIncreaseCase(): RentIncreaseCase {
  return {
    landlordName: "",
    landlordAddress: "",
    landlordPhone: "",
    landlordEmail: "",
    signatoryCapacity: "landlord",
    propertyAddress: "",
    postcode: "",
    propertyInEngland: true,
    tenantNames: [""],
    tenancyStartDate: "",
    currentRent: 0,
    rentFrequency: "monthly",
    lastIncreaseDate: "",
    firstIncreaseAfter2003Date: "",
    billsIncludedInRent: false,
    proposedRent: 0,
    serviceDate: todayISO(),
    serviceMethod: "hand",
    emailServiceAgreed: false,
  };
}

const WEEK = 7;

function daysBetween(a: string, b: string): number {
  return Math.round((parseISODate(b).getTime() - parseISODate(a).getTime()) / 86_400_000);
}

/** The anniversary of `anchor` closest to `date`. */
function nearestAnniversary(anchor: string, date: string): string {
  const year = parseISODate(date).getFullYear();
  const anchorYear = parseISODate(anchor).getFullYear();
  const candidates = [year - 1, year, year + 1].map((y) => addMonthsISO(anchor, (y - anchorYear) * 12));
  return candidates.reduce((best, current) =>
    Math.abs(daysBetween(current, date)) < Math.abs(daysBetween(best, date)) ? current : best,
  );
}

/** First tenancy-period start date on or after `date`. Periods run from the tenancy start date. */
export function nextPeriodStart(date: string, tenancyStart: string, frequency: RentFrequency): string {
  if (!tenancyStart || date <= tenancyStart) return tenancyStart || date;
  if (frequency === "monthly") {
    const start = parseISODate(tenancyStart);
    const target = parseISODate(date);
    let months = (target.getFullYear() - start.getFullYear()) * 12 + (target.getMonth() - start.getMonth());
    let candidate = addMonthsISO(tenancyStart, months);
    while (candidate < date) {
      months += 1;
      candidate = addMonthsISO(tenancyStart, months);
    }
    return candidate;
  }
  const step = frequency === "weekly" ? WEEK : WEEK * 2;
  const periods = Math.ceil(daysBetween(tenancyStart, date) / step);
  return addDaysISO(tenancyStart, periods * step);
}

export function calculateRentIncrease(input: RentIncreaseCase): RentIncreaseResult {
  const c: RentIncreaseCase = {
    ...emptyRentIncreaseCase(),
    ...input,
    tenantNames: input.tenantNames.map((name) => name.trim()).filter(Boolean),
  };

  const issues: Issue[] = [];
  const serviceDate = c.serviceDate || todayISO();
  const tenancyStart = c.tenancyStartDate || serviceDate;

  if (!c.propertyInEngland) {
    issues.push({
      id: "england",
      severity: "blocker",
      title: "Property is not in England",
      detail: "Form 4A and the Section 13 process only apply to assured tenancies in England.",
      fix: "Use the correct process for Wales, Scotland or Northern Ireland.",
    });
  } else {
    issues.push({
      id: "england",
      severity: "pass",
      title: "England confirmed",
      detail: "The Section 13 / Form 4A process applies to private assured periodic tenancies in England.",
    });
  }

  if (!c.propertyAddress.trim()) {
    issues.push({
      id: "address",
      severity: "blocker",
      title: "Property address is missing",
      detail: "Form 4A question 1.2 must identify the property.",
      fix: "Add the full address, including postcode.",
    });
  }

  if (c.tenantNames.length === 0) {
    issues.push({
      id: "tenants",
      severity: "blocker",
      title: "No tenant names entered",
      detail: "Form 4A question 1.1 must name every tenant on a joint tenancy.",
      fix: "Add the full legal name of every tenant.",
    });
  }

  if (!c.tenancyStartDate) {
    issues.push({
      id: "start-date",
      severity: "blocker",
      title: "Tenancy start date is missing",
      detail: "Form 4A question 4.2 asks for it, and the 52-week rule and rent-period day are measured from it.",
      fix: "Add the date the tenancy started.",
    });
  }

  if (!isEnglandPostcode(c.postcode)) {
    issues.push({
      id: "postcode",
      severity: "warning",
      title: "Postcode could not be validated",
      detail: "Check the postcode is complete and in the standard UK format.",
      fix: "Re-enter the postcode, for example SW1A 1AA.",
    });
  }

  if (c.currentRent <= 0) {
    issues.push({
      id: "current-rent",
      severity: "blocker",
      title: "Current rent is missing",
      detail: "Form 4A question 4.1 asks for the current rent and how often it is paid.",
      fix: "Add the current rent.",
    });
  }

  if (c.proposedRent <= 0) {
    issues.push({
      id: "proposed-rent",
      severity: "blocker",
      title: "Proposed rent is missing",
      detail: "Form 4A question 4.5 asks for the new rent.",
      fix: "Add the proposed new rent.",
    });
  } else if (c.proposedRent <= c.currentRent) {
    issues.push({
      id: "proposed-rent-lower",
      severity: "blocker",
      title: "Proposed rent is not higher than the current rent",
      detail: "Form 4A is for proposing an increased rent.",
      fix: "Check the figures. If you are reducing the rent, agree it in writing instead.",
    });
  }

  if (serviceDate < tenancyStart) {
    issues.push({
      id: "service-before-start",
      severity: "blocker",
      title: "Service date is before the tenancy started",
      detail: "The notice cannot be served before the tenancy exists.",
      fix: "Check the tenancy start date and the service date.",
    });
  }

  if (serviceDate > todayISO()) {
    issues.push({
      id: "future-service",
      severity: "warning",
      title: "Service date is in the future",
      detail: "The calculated dates assume service on the date entered. If you serve later, the start date may move.",
      fix: "Enter the date you actually served, or will serve, the notice.",
    });
  }

  if (c.serviceMethod === "email" && !c.emailServiceAgreed) {
    issues.push({
      id: "email-service",
      severity: "warning",
      title: "Email service not agreed",
      detail:
        "Form 4A says: if your written tenancy agreement specifies agreed methods of service, use one of those. Otherwise hand it over in person, leave it at the tenant's address, or send it by registered post.",
      fix: "Hand it to the tenant, leave it at the property, or use registered post.",
    });
  }

  // ---- Date rules (Form 4A Note A) ------------------------------------
  const effectiveServiceDate = c.serviceMethod === "post" ? addBusinessDaysISO(serviceDate, 2) : serviceDate;
  if (c.serviceMethod === "post") {
    issues.push({
      id: "postal-service",
      severity: "pass",
      title: "Postal service buffer applied",
      detail: `You chose post. The two months are counted from ${formatDate(effectiveServiceDate)}, two business days after posting. Use registered post and keep the receipt.`,
    });
  }

  const earliestByNotice = addMonthsISO(effectiveServiceDate, 2);
  const earliestByTenancy = addDaysISO(tenancyStart, 52 * WEEK);

  let earliestByLastIncrease: string | null = null;
  let fiftyThreeWeekRule = false;
  if (c.lastIncreaseDate) {
    earliestByLastIncrease = addDaysISO(c.lastIncreaseDate, 52 * WEEK);
    if (c.firstIncreaseAfter2003Date) {
      const anniversary = nearestAnniversary(c.firstIncreaseAfter2003Date, earliestByLastIncrease);
      if (daysBetween(earliestByLastIncrease, anniversary) > 6) {
        earliestByLastIncrease = addDaysISO(c.lastIncreaseDate, 53 * WEEK);
        fiftyThreeWeekRule = true;
      }
    }
  }

  if (c.tenancyStartDate && serviceDate < earliestByTenancy && !c.lastIncreaseDate) {
    issues.push({
      id: "first-year",
      severity: "pass",
      title: "First 52 weeks accounted for",
      detail: `The tenancy started on ${formatDate(tenancyStart)}. The first increase cannot start before ${formatDate(earliestByTenancy)}. The start date below already reflects this.`,
    });
  }

  if (c.lastIncreaseDate) {
    if (c.lastIncreaseDate > serviceDate) {
      issues.push({
        id: "last-increase-future",
        severity: "blocker",
        title: "Last increase date is after the service date",
        detail: "Check the date the last rent increase took effect.",
        fix: "Correct the last increase date.",
      });
    } else {
      issues.push({
        id: "once-a-year",
        severity: "pass",
        title: fiftyThreeWeekRule ? "53-week rule applied" : "52 weeks since the last increase",
        detail: fiftyThreeWeekRule
          ? `52 weeks after the last increase would fall more than 6 days before the anniversary of the first increase after 11 February 2003, so 53 weeks apply: no earlier than ${formatDate(earliestByLastIncrease ?? "")}.`
          : `The new rent cannot start before ${formatDate(earliestByLastIncrease ?? "")}, 52 weeks after the last increase. The start date below already reflects this.`,
      });
      if (!c.firstIncreaseAfter2003Date) {
        issues.push({
          id: "q44-missing",
          severity: "warning",
          title: "First increase after 11 February 2003 not entered",
          detail:
            "Form 4A question 4.4 asks for this date. It decides whether 52 or 53 weeks must pass since the last increase. Without it, the 53-week check cannot be done.",
          fix: "Enter the date of the first increase after 11 February 2003 if there was one (often the first increase in this tenancy).",
        });
      }
    }
  } else {
    issues.push({
      id: "once-a-year",
      severity: "pass",
      title: "No previous increase recorded",
      detail: "The 52-week rule is measured from the start of the tenancy.",
    });
  }

  const dates = [earliestByNotice, earliestByTenancy, earliestByLastIncrease].filter(Boolean) as string[];
  const earliestBeforeAlignment = [...dates].sort().at(-1) ?? earliestByNotice;
  const earliestStartDate = c.tenancyStartDate
    ? nextPeriodStart(earliestBeforeAlignment, c.tenancyStartDate, c.rentFrequency)
    : earliestBeforeAlignment;

  if (earliestStartDate !== earliestBeforeAlignment) {
    issues.push({
      id: "period-start",
      severity: "pass",
      title: "Start date moved to the next rent day",
      detail: `Form 4A Note A4: the new rent must start at the beginning of a tenancy period. The earliest legal date is ${formatDate(earliestBeforeAlignment)}, so the start date is moved to the next rent day, ${formatDate(earliestStartDate)}.`,
    });
  }

  issues.push({
    id: "rent-day",
    severity: "pass",
    title: "Rent day assumed from the tenancy start date",
    detail: `Tenancy periods are taken to begin on the same ${c.rentFrequency === "monthly" ? "day of the month" : "weekday"} as the tenancy start date (${formatDate(tenancyStart, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}). If the tenancy agreement sets a different period start, use that day instead.`,
  });

  const increaseAmount = Math.max(0, c.proposedRent - c.currentRent);
  const increasePercent = c.currentRent > 0 ? (increaseAmount / c.currentRent) * 100 : 0;

  if (increasePercent > 25) {
    issues.push({
      id: "large-increase",
      severity: "warning",
      title: "Large proposed increase",
      detail: `The proposed increase is ${increasePercent.toFixed(1)}%. The tenant can refer the rent to the First-tier Tribunal before the start date. The tribunal decides the open-market rent and the tenant does not pay more than you proposed. The new rent does not apply until the tribunal decides.`,
      fix: "Keep evidence of comparable open-market rents for similar properties nearby.",
    });
  }

  const blockers = issues.filter((issue) => issue.severity === "blocker");
  const warnings = issues.filter((issue) => issue.severity === "warning");
  const passes = issues.filter((issue) => issue.severity === "pass");
  const readinessScore = Math.max(0, Math.min(100, 100 - blockers.length * 22 - warnings.length * 6));

  return {
    earliestStartDate,
    earliestBeforeAlignment,
    effectiveServiceDate,
    earliestByNotice,
    earliestByTenancy,
    earliestByLastIncrease,
    fiftyThreeWeekRule,
    issues,
    blockers,
    warnings,
    passes,
    readinessScore,
    increaseAmount,
    increasePercent,
  };
}

/** Rent-period due dates between `from` and `to` (inclusive), used for the arrears schedule. */
export function rentDueDates(tenancyStart: string, frequency: RentFrequency, to: string, max = 12): string[] {
  if (!tenancyStart || !to || to < tenancyStart) return [];
  const result: string[] = [];
  let index = 0;
  for (;;) {
    const date =
      frequency === "monthly"
        ? addMonthsISO(tenancyStart, index)
        : addDaysISO(tenancyStart, index * (frequency === "weekly" ? WEEK : WEEK * 2));
    if (date > to) break;
    result.push(date);
    index += 1;
    if (index > 2000) break;
  }
  return result.slice(-max);
}

