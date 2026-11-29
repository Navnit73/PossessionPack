import { addMonthsISO, formatDate, isEnglandPostcode, parseISODate, todayISO } from "@/lib/utils";
import type { Issue } from "@/lib/legal/section8";
import type { RentFrequency, ServiceMethod } from "@/lib/legal/section8";

export type RentIncreaseCase = {
  landlordName: string;
  landlordAddress: string;
  propertyAddress: string;
  postcode: string;
  propertyInEngland: boolean;
  tenantNames: string[];
  tenancyStartDate: string;
  currentRent: number;
  rentFrequency: RentFrequency;
  lastIncreaseDate: string;
  proposedRent: number;
  serviceDate: string;
  serviceMethod: ServiceMethod;
  emailServiceAgreed: boolean;
};

export type RentIncreaseResult = {
  earliestStartDate: string;
  earliestByNotice: string;
  earliestByTenancy: string;
  earliestByLastIncrease: string | null;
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
    propertyAddress: "",
    postcode: "",
    propertyInEngland: true,
    tenantNames: [""],
    tenancyStartDate: "",
    currentRent: 0,
    rentFrequency: "monthly",
    lastIncreaseDate: "",
    proposedRent: 0,
    serviceDate: todayISO(),
    serviceMethod: "hand",
    emailServiceAgreed: false,
  };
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
      detail: "The Section 13 / Form 4A process applies.",
    });
  }

  if (!c.propertyAddress.trim()) {
    issues.push({
      id: "address",
      severity: "blocker",
      title: "Property address is missing",
      detail: "Form 4A must identify the property.",
      fix: "Add the full address, including postcode.",
    });
  }

  if (c.tenantNames.length === 0) {
    issues.push({
      id: "tenants",
      severity: "blocker",
      title: "No tenant names entered",
      detail: "Serve the notice on every tenant named on the tenancy.",
      fix: "Add the full legal name of every tenant.",
    });
  }

  if (!c.tenancyStartDate) {
    issues.push({
      id: "start-date",
      severity: "blocker",
      title: "Tenancy start date is missing",
      detail: "The 12-month rule is measured from the start of the tenancy.",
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
      detail: "The notice must state the current rent and the proposed new rent.",
      fix: "Add the current rent.",
    });
  }

  if (c.proposedRent <= 0) {
    issues.push({
      id: "proposed-rent",
      severity: "blocker",
      title: "Proposed rent is missing",
      detail: "The notice must state the new rent.",
      fix: "Add the proposed new rent.",
    });
  } else if (c.proposedRent <= c.currentRent) {
    issues.push({
      id: "proposed-rent-lower",
      severity: "blocker",
      title: "Proposed rent is not higher than the current rent",
      detail: "A Section 13 notice is for proposing a new rent. It should be higher than the current rent.",
      fix: "Check the figures. If you are reducing the rent, use a written agreement instead.",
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
      detail: "The calculated dates assume service on the date entered.",
      fix: "Enter the date you actually served, or will serve, the notice.",
    });
  }

  if (c.serviceMethod === "email" && !c.emailServiceAgreed) {
    issues.push({
      id: "email-service",
      severity: "warning",
      title: "Email service not agreed",
      detail: "Email service is only safe if the tenancy allows it or the tenant agrees in writing.",
      fix: "Use hand delivery or post, or obtain written agreement.",
    });
  }

  // ---- Date rules -------------------------------------------------------
  const earliestByNotice = addMonthsISO(serviceDate, 2);
  const earliestByTenancy = addMonthsISO(tenancyStart, 12);
  const earliestByLastIncrease = c.lastIncreaseDate ? addMonthsISO(c.lastIncreaseDate, 12) : null;

  if (c.tenancyStartDate && serviceDate < earliestByTenancy) {
    issues.push({
      id: "first-year",
      severity: "warning",
      title: "The first 12 months of the tenancy have not ended",
      detail: `The tenancy started on ${formatDate(tenancyStart)}. Rent cannot be increased until ${formatDate(earliestByTenancy)} at the earliest.`,
      fix: "The earliest lawful start date below already accounts for this.",
    });
  }

  if (c.lastIncreaseDate) {
    if (c.lastIncreaseDate > serviceDate) {
      issues.push({
        id: "last-increase-future",
        severity: "blocker",
        title: "Last increase date is after the service date",
        detail: "Check the date of the last rent increase.",
        fix: "Correct the last increase date.",
      });
    } else if (earliestByLastIncrease && earliestByLastIncrease > earliestByNotice) {
      issues.push({
        id: "once-a-year",
        severity: "warning",
        title: "The 12-month gap since the last increase has not ended",
        detail: `The last increase was on ${formatDate(c.lastIncreaseDate)}. The next increase cannot take effect before ${formatDate(earliestByLastIncrease)}.`,
        fix: "The earliest lawful start date below already accounts for this.",
      });
    } else {
      issues.push({
        id: "once-a-year",
        severity: "pass",
        title: "12 months since the last increase",
        detail: "The proposed start date can be at least 12 months after the last increase.",
      });
    }
  } else {
    issues.push({
      id: "once-a-year",
      severity: "pass",
      title: "No previous increase recorded",
      detail: "The 12-month rule is measured from the start of the tenancy.",
    });
  }

  const dates = [earliestByNotice, earliestByTenancy, earliestByLastIncrease].filter(Boolean) as string[];
  const earliestStartDate = dates.sort().at(-1) ?? earliestByNotice;

  const increaseAmount = Math.max(0, c.proposedRent - c.currentRent);
  const increasePercent = c.currentRent > 0 ? (increaseAmount / c.currentRent) * 100 : 0;

  if (increasePercent > 25) {
    issues.push({
      id: "large-increase",
      severity: "warning",
      title: "Large proposed increase",
      detail: `The proposed increase is ${increasePercent.toFixed(1)}%. A tenant can challenge an increase above the open market rent at the First-tier Tribunal.`,
      fix: "Keep evidence of comparable open-market rents for the property.",
    });
  }

  const blockers = issues.filter((issue) => issue.severity === "blocker");
  const warnings = issues.filter((issue) => issue.severity === "warning");
  const passes = issues.filter((issue) => issue.severity === "pass");
  const readinessScore = Math.max(0, Math.min(100, 100 - blockers.length * 22 - warnings.length * 6));

  return {
    earliestStartDate,
    earliestByNotice,
    earliestByTenancy,
    earliestByLastIncrease,
    issues,
    blockers,
    warnings,
    passes,
    readinessScore,
    increaseAmount,
    increasePercent,
  };
}
