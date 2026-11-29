import { describe, expect, it } from "vitest";
import { calculateSection8, emptySection8Case, type Section8Case } from "@/lib/legal/section8";

function base(overrides: Partial<Section8Case> = {}): Section8Case {
  return {
    ...emptySection8Case(),
    landlordName: "Alex Morgan",
    landlordAddress: "12 High Street, Leeds LS1 1AA",
    propertyAddress: "4 Park Road, London",
    postcode: "SW1A 1AA",
    tenancyStartDate: "2024-04-01",
    rentAmount: 1200,
    rentFrequency: "monthly",
    serviceDate: "2026-11-29",
    tenantNames: ["Sam Taylor"],
    grounds: [{ id: "8", particulars: "Rent is £1,200 per month. March, April and May 2026 unpaid.", arrearsAmount: 3600 }],
    ...overrides,
  };
}

describe("Section 8 rules", () => {
  it("calculates a four-week notice period and the earliest court date", () => {
    const result = calculateSection8(base());
    expect(result.noticeLabel).toBe("4 weeks");
    expect(result.earliestCourtDate).toBe("2026-12-27");
    expect(result.noticeValidUntil).toBe("2027-11-29");
  });

  it("blocks Ground 8 when arrears are below three months", () => {
    const result = calculateSection8(
      base({ grounds: [{ id: "8", particulars: "Rent arrears of two months.", arrearsAmount: 2400 }] }),
    );
    expect(result.blockers.some((issue) => issue.id === "ground-8-threshold")).toBe(true);
  });

  it("uses the longest notice period when grounds are mixed", () => {
    const result = calculateSection8(
      base({
        grounds: [
          { id: "1A", particulars: "I intend to sell the property with vacant possession in 2027." },
          { id: "8", particulars: "Rent is £1,200 per month. March, April and May 2026 unpaid.", arrearsAmount: 3600 },
        ],
      }),
    );
    expect(result.noticeLabel).toBe("4 months");
    expect(result.earliestCourtDate).toBe("2027-03-29");
  });

  it("blocks Ground 1A in the first 12 months", () => {
    const result = calculateSection8(
      base({
        tenancyStartDate: "2026-06-01",
        serviceDate: "2026-11-29",
        grounds: [{ id: "1A", particulars: "I intend to sell the property with vacant possession next year." }],
      }),
    );
    expect(result.blockers.some((issue) => issue.id === "ground-1A-first12")).toBe(true);
  });

  it("blocks an unprotected deposit", () => {
    const result = calculateSection8(base({ depositTaken: true, depositProtected: false }));
    expect(result.blockers.some((issue) => issue.id === "deposit-protection")).toBe(true);
  });

  it("treats an ASB ground as immediate", () => {
    const result = calculateSection8(
      base({
        grounds: [{ id: "14", particulars: "Dated incident log with repeated noise and neighbour statements." }],
        asbEvidence: "Three incidents in October and November 2026, reported to the council.",
      }),
    );
    expect(result.asbImmediate).toBe(true);
    expect(result.noticeLabel).toContain("Immediate");
    expect(result.earliestCourtDate).toBe("2026-11-29");
  });

  it("flags a property outside England as a blocker", () => {
    const result = calculateSection8(base({ propertyInEngland: false }));
    expect(result.blockers.some((issue) => issue.id === "england")).toBe(true);
  });
});
