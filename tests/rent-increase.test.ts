import { describe, expect, it } from "vitest";
import { calculateRentIncrease, emptyRentIncreaseCase, type RentIncreaseCase } from "@/lib/legal/rent-increase";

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
  it("uses the latest of the two-month, first-year and last-increase dates", () => {
    const result = calculateRentIncrease(base());
    expect(result.earliestByNotice).toBe("2027-08-01");
    expect(result.earliestByTenancy).toBe("2026-08-01");
    expect(result.earliestByLastIncrease).toBe("2027-08-01");
    expect(result.earliestStartDate).toBe("2027-08-01");
  });

  it("blocks a proposed rent that is not higher", () => {
    const result = calculateRentIncrease(base({ proposedRent: 1000 }));
    expect(result.blockers.some((issue) => issue.id === "proposed-rent-lower")).toBe(true);
  });

  it("records the 12-month rule when the last increase is recent", () => {
    const result = calculateRentIncrease(base({ lastIncreaseDate: "2027-01-01", serviceDate: "2027-06-01" }));
    expect(result.earliestByLastIncrease).toBe("2028-01-01");
    expect(result.earliestStartDate).toBe("2028-01-01");
  });

  it("flags a property outside England", () => {
    const result = calculateRentIncrease(base({ propertyInEngland: false }));
    expect(result.blockers.some((issue) => issue.id === "england")).toBe(true);
  });
});
