import { describe, expect, it } from "vitest";
import { addBusinessDaysISO, calculateSection8, emptySection8Case, type Section8Case } from "@/lib/legal/section8";
import { getGround, grounds } from "@/lib/legal/grounds";
import { groundWording } from "@/lib/legal/ground-wording";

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

  it("moves the Ground 1A date to the first anniversary when served in the first year", () => {
    // Served at month 6: 4 months' notice would give 29 March 2027, before the anniversary.
    const result = calculateSection8(
      base({
        tenancyStartDate: "2026-06-01",
        serviceDate: "2026-11-29",
        grounds: [{ id: "1A", particulars: "I intend to sell the property with vacant possession next year." }],
      }),
    );
    expect(result.blockers).toHaveLength(0);
    expect(result.earliestCourtDate).toBe("2027-06-01");
    expect(result.dateAdjustments).toHaveLength(1);
  });

  it("does not move the Ground 1 date when served from month 8", () => {
    const result = calculateSection8(
      base({
        tenancyStartDate: "2026-03-15",
        serviceDate: "2026-11-20",
        grounds: [{ id: "1", particulars: "My daughter will move in as her only home from April 2027." }],
      }),
    );
    expect(result.earliestCourtDate).toBe("2027-03-20");
    expect(result.dateAdjustments).toHaveLength(0);
  });

  it("moves the Ground 4A date into the 1 June to 30 September window", () => {
    const result = calculateSection8(
      base({
        tenancyStartDate: "2025-09-01",
        serviceDate: "2026-11-29",
        studentHmo: true,
        studentNoticeGiven: true,
        grounds: [{ id: "4A", particulars: "HMO let to four full-time students; needed for new students in September 2027." }],
      }),
    );
    expect(result.earliestCourtDate).toBe("2027-06-01");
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

  it("exempts Grounds 7A and 14 from the deposit bar, but not other grounds", () => {
    const asbOnly = calculateSection8(
      base({
        depositProtected: false,
        grounds: [{ id: "14", particulars: "Dated incident log with repeated noise and neighbour statements." }],
        asbEvidence: "Three incidents in October and November 2026, reported to the council.",
      }),
    );
    expect(asbOnly.blockers.some((issue) => issue.id === "deposit-protection")).toBe(false);
    expect(asbOnly.warnings.some((issue) => issue.id === "deposit-protection")).toBe(true);

    const mixed = calculateSection8(
      base({
        depositProtected: false,
        grounds: [
          { id: "14", particulars: "Dated incident log with repeated noise and neighbour statements." },
          { id: "8", particulars: "Rent is £1,200 per month. March, April and May 2026 unpaid.", arrearsAmount: 3600 },
        ],
      }),
    );
    expect(mixed.blockers.some((issue) => issue.id === "deposit-protection")).toBe(true);
  });

  it("blocks arrears grounds during a Breathing Space", () => {
    const result = calculateSection8(base({ breathingSpace: true }));
    expect(result.blockers.some((issue) => issue.id === "breathing-space")).toBe(true);
    const nonArrears = calculateSection8(
      base({ breathingSpace: true, grounds: [{ id: "12", particulars: "Clause 4.2 breached: unauthorised pet kept since June 2026." }] }),
    );
    expect(nonArrears.blockers.some((issue) => issue.id === "breathing-space")).toBe(false);
  });

  it("reads the arrears amount from Ground 10 when Ground 8 is not used", () => {
    const result = calculateSection8(
      base({ grounds: [{ id: "10", particulars: "Rent of £1,200 for October 2026 is unpaid.", arrearsAmount: 1200 }] }),
    );
    expect(result.arrears?.amount).toBe(1200);
    expect(result.warnings.some((issue) => issue.id === "arrears-amount")).toBe(false);
  });

  it("adds two business days for postal service", () => {
    // Friday 27 Nov 2026 + 2 business days = Tuesday 1 Dec 2026; + 4 weeks = 29 Dec 2026
    expect(addBusinessDaysISO("2026-11-27", 2)).toBe("2026-12-01");
    const result = calculateSection8(base({ serviceDate: "2026-11-27", serviceMethod: "post" }));
    expect(result.effectiveServiceDate).toBe("2026-12-01");
    expect(result.earliestCourtDate).toBe("2026-12-29");
  });

  it("matches the GOV.UK worked example: Grounds 8 and 7 served 1 June 2026 -> 1 August 2026", () => {
    const result = calculateSection8(
      base({
        tenancyStartDate: "2024-01-01",
        serviceDate: "2026-06-01",
        grounds: [
          { id: "8", particulars: "Rent is £1,200 per month. March, April and May 2026 unpaid.", arrearsAmount: 3600 },
          { id: "7", particulars: "The tenant died on 2 March 2026 and the tenancy passed under the will." },
        ],
      }),
    );
    expect(result.earliestCourtDate).toBe("2026-08-01");
  });

  it("uses 13 weeks for fortnightly rent", () => {
    const result = calculateSection8(
      base({ rentAmount: 500, rentFrequency: "fortnightly", grounds: [{ id: "8", particulars: "Seven fortnightly payments missed since August 2026.", arrearsAmount: 3250 }] }),
    );
    expect(result.arrears?.required).toBe(3250);
    expect(result.arrears?.met).toBe(true);
  });

  it("classifies grounds as GOV.UK does: 1-8 mandatory, 9-18 discretionary", () => {
    for (const ground of grounds) {
      const number = Number.parseInt(ground.id, 10);
      expect(ground.type).toBe(number <= 8 ? "mandatory" : "discretionary");
    }
    expect(getGround("15")?.name).toContain("furniture");
    expect(getGround("17")?.name).toContain("false statement");
  });

  it("uses the GOV.UK notice periods", () => {
    const expected: Record<string, string> = {
      "1": "4 months", "1A": "4 months", "2": "4 months", "4A": "4 months", "6": "4 months", "6B": "4 months",
      "7": "2 months", "9": "2 months", "8": "4 weeks", "10": "4 weeks", "11": "4 weeks",
      "12": "2 weeks", "13": "2 weeks", "15": "2 weeks", "17": "2 weeks", "7A": "Immediate", "14": "Immediate",
    };
    for (const ground of grounds) expect(ground.notice.label).toBe(expected[ground.id]);
  });

  it("has official legal wording for every supported ground", () => {
    for (const ground of grounds) {
      expect(groundWording[ground.id]?.legal.length).toBeGreaterThan(40);
    }
    expect(groundWording["8"].legal).toContain("universal credit");
  });
});
