import { describe, expect, it } from "vitest";
import { calculateRentIncrease, emptyRentIncreaseCase, nextPeriodStart, rentDueDates, type RentIncreaseCase } from "@/lib/legal/rent-increase";

function base(overrides: Partial<RentIncreaseCase> = {}): RentIncreaseCase {
  return {
    ...emptyRentIncreaseCase(),
    landlordName: "Alex Morgan",
    landlordAddress: "12 High Street, Leeds LS1 1AA",
    propertyAddress: "4 Park Road, London",
    postcode: "SW1A 1AA",
    tenantNames: ["Sam Taylor"],
    tenancyStartDate: "2025-08-01",
    currentRent: 1000,
    proposedRent: 1100,
    lastIncreaseDate: "2026-08-01",
    serviceDate: "2027-06-01",
    ...overrides,
  };
}

describe("Rent increase rules", () => {
  it("uses the latest of two months' notice and the 52-week rules, on a rent day", () => {
    const result = calculateRentIncrease(base());
    expect(result.earliestByNotice).toBe("2027-08-01");
    expect(result.earliestByTenancy).toBe("2026-07-31"); // 52 weeks, not 12 months
    expect(result.earliestByLastIncrease).toBe("2027-07-31");
    expect(result.earliestStartDate).toBe("2027-08-01");
  });

  it("moves the start date to the next rent day (Form 4A Note A4)", () => {
    const result = calculateRentIncrease(
      base({ tenancyStartDate: "2024-04-20", lastIncreaseDate: "2025-04-20", serviceDate: "2026-12-01" }),
    );
    expect(result.earliestBeforeAlignment).toBe("2027-02-01");
    expect(result.earliestStartDate).toBe("2027-02-20");
  });

  it("aligns weekly tenancies to the same weekday", () => {
    // Tenancy began Monday 6 Jan 2025
    expect(nextPeriodStart("2026-03-04", "2025-01-06", "weekly")).toBe("2026-03-09");
    expect(nextPeriodStart("2026-03-09", "2025-01-06", "weekly")).toBe("2026-03-09");
    expect(nextPeriodStart("2026-03-04", "2025-01-06", "fortnightly")).toBe("2026-03-16");
  });

  it("applies the 53-week rule when 52 weeks would drift more than 6 days before the anniversary", () => {
    // First increase after 2003 was 10 April 2020; last increase 3 April 2026.
    // 52 weeks after 3 April 2026 is 2 April 2027, 8 days before 10 April 2027 -> 53 weeks.
    const result = calculateRentIncrease(
      base({
        tenancyStartDate: "2019-04-03",
        rentFrequency: "weekly",
        firstIncreaseAfter2003Date: "2020-04-10",
        lastIncreaseDate: "2026-04-03",
        serviceDate: "2026-11-01",
      }),
    );
    expect(result.fiftyThreeWeekRule).toBe(true);
    expect(result.earliestByLastIncrease).toBe("2027-04-09");
  });

  it("blocks a proposed rent that is not higher", () => {
    const result = calculateRentIncrease(base({ proposedRent: 1000 }));
    expect(result.blockers.some((issue) => issue.id === "proposed-rent-lower")).toBe(true);
  });

  it("applies the 52-week rule when the last increase is recent", () => {
    const result = calculateRentIncrease(base({ lastIncreaseDate: "2027-01-01", serviceDate: "2027-06-01" }));
    expect(result.earliestByLastIncrease).toBe("2027-12-31");
    expect(result.earliestStartDate).toBe("2028-01-01"); // next rent day (the 1st)
  });

  it("lists rent due dates up to service for the arrears schedule", () => {
    expect(rentDueDates("2026-01-31", "monthly", "2026-04-30")).toEqual(["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"]);
  });

  it("flags a property outside England", () => {
    const result = calculateRentIncrease(base({ propertyInEngland: false }));
    expect(result.blockers.some((issue) => issue.id === "england")).toBe(true);
  });
});
