export type GroundId =
  | "1"
  | "1A"
  | "2"
  | "4A"
  | "6"
  | "6B"
  | "7"
  | "7A"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12"
  | "13"
  | "14"
  | "15";

export type GroundType = "mandatory" | "discretionary";

export type NoticePeriod =
  | { kind: "immediate"; label: "Immediate"; days: 0 }
  | { kind: "days"; label: string; days: number }
  | { kind: "months"; label: string; months: number };

export type Ground = {
  id: GroundId;
  name: string;
  plain: string;
  type: GroundType;
  notice: NoticePeriod;
  first12Months: boolean; // can it be used in the first 12 months?
  reletRestriction?: string;
  evidence: string[];
  prompts: string[];
  group: "arrears" | "owner" | "sale" | "asb" | "breach" | "other";
  warning?: string;
};

export const grounds: Ground[] = [
  {
    id: "1",
    name: "Ground 1 — landlord or family moving in",
    plain: "You or a close family member intend to live in the property as their main home.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: false,
    reletRestriction:
      "You cannot re-let the property for 12 months after the notice expires if you rely on this ground.",
    evidence: [
      "A signed statement of intent to occupy",
      "Evidence of the family relationship, if relevant",
      "Any mortgage or insurance documents showing owner-occupation",
    ],
    prompts: [
      "Who intends to move in, and what is their relationship to you?",
      "When do you intend to move in?",
      "Why do you need the property back?",
    ],
    group: "owner",
  },
  {
    id: "1A",
    name: "Ground 1A — landlord intends to sell",
    plain: "You intend to sell the property and need vacant possession.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: false,
    reletRestriction:
      "You cannot re-let the property for 12 months after the notice expires if you rely on this ground.",
    evidence: [
      "Evidence of the intention to sell (valuation, estate agent instruction, draft particulars)",
      "A statement that you intend to sell with vacant possession",
    ],
    prompts: [
      "When do you intend to market the property?",
      "Have you instructed an agent or obtained a valuation?",
      "Why do you need vacant possession rather than selling with the tenant in place?",
    ],
    group: "sale",
  },
  {
    id: "2",
    name: "Ground 2 — mortgage lender possession",
    plain: "A mortgage lender is entitled to possession and has started proceedings.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: true,
    evidence: [
      "Mortgage lender's letter or court claim",
      "Evidence that the lender is entitled to possession",
    ],
    prompts: [
      "Which lender is taking action?",
      "What stage are the lender's proceedings at?",
      "What is the lender's reference?",
    ],
    group: "other",
    warning: "This ground is unusual and fact-specific. Take legal advice before serving.",
  },
  {
    id: "4A",
    name: "Ground 4A — student HMO",
    plain: "The property is a student HMO and you need it back for the next academic year.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: true,
    evidence: [
      "Tenancy agreement showing full-time students on a joint contract",
      "The pre-tenancy notice warning that Ground 4A might be used",
      "HMO licence, if required",
    ],
    prompts: [
      "Is the property an HMO let to full-time students on a joint contract?",
      "Did you give the required notice at the start of the tenancy?",
      "Which academic year do you need the property for?",
    ],
    group: "other",
    warning: "Ground 4A only applies to certain student HMOs and requires pre-tenancy notice.",
  },
  {
    id: "6",
    name: "Ground 6 — redevelopment",
    plain: "You intend to demolish or reconstruct the property and cannot reasonably do so with the tenant in occupation.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: true,
    evidence: [
      "Planning permission or building regulations approval",
      "Contractor specification and timetable",
      "Evidence that the works cannot be done with the tenant in place",
    ],
    prompts: [
      "What works do you intend to carry out?",
      "Do you have planning permission or building regulations approval?",
      "Why can the works not be carried out with the tenant in occupation?",
    ],
    group: "other",
    warning: "Redevelopment grounds are heavily fact-dependent. Take legal advice before serving.",
  },
  {
    id: "6B",
    name: "Ground 6B — enforcement action",
    plain: "A relevant enforcement authority requires possession to take action.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: true,
    evidence: [
      "Enforcement notice or order",
      "Correspondence with the authority",
    ],
    prompts: [
      "Which authority is taking enforcement action?",
      "What does the notice or order require?",
      "What is the deadline?",
    ],
    group: "other",
    warning: "This ground is unusual. Take legal advice before serving.",
  },
  {
    id: "7",
    name: "Ground 7 — death of the tenant",
    plain: "The tenant has died and the tenancy has devolved to another person.",
    type: "mandatory",
    notice: { kind: "months", label: "2 months", months: 2 },
    first12Months: true,
    evidence: ["Death certificate", "Grant of probate or letters of administration, if available"],
    prompts: [
      "Who is the person now entitled to the tenancy?",
      "When did the tenant die?",
      "What evidence do you hold?",
    ],
    group: "other",
  },
  {
    id: "7A",
    name: "Ground 7A — serious antisocial behaviour",
    plain: "The tenant, or someone in the household, has been convicted of a serious offence or breached a relevant order.",
    type: "mandatory",
    notice: { kind: "immediate", label: "Immediate", days: 0 },
    first12Months: true,
    evidence: [
      "Conviction, caution, or court order",
      "Police or council correspondence",
      "Incident log",
    ],
    prompts: [
      "What conviction, order, or finding is relied on?",
      "Which court or authority was involved?",
      "Summarise the incidents and dates.",
    ],
    group: "asb",
    warning: "Court proceedings may begin immediately, but evidence must be strong.",
  },
  {
    id: "8",
    name: "Ground 8 — at least 3 months' rent arrears",
    plain: "The tenant owes at least 3 months' rent (13 weeks if weekly/fortnightly) both when the notice is served and at the hearing.",
    type: "mandatory",
    notice: { kind: "days", label: "4 weeks", days: 28 },
    first12Months: true,
    evidence: [
      "Rent statement showing every payment and missed payment",
      "Tenancy agreement showing rent and payment frequency",
      "Bank statements or ledger",
      "Arrears calculation at the date of service",
    ],
    prompts: [
      "How much rent is owed at the date you will serve?",
      "What is the rent, and how often is it paid?",
      "List the missed payments and dates.",
    ],
    group: "arrears",
    warning:
      "Ground 8 is assessed at both service and the hearing. If the tenant pays down the arrears, the mandatory ground may fail.",
  },
  {
    id: "9",
    name: "Ground 9 — suitable alternative accommodation",
    plain: "Suitable alternative accommodation is available for the tenant.",
    type: "mandatory",
    notice: { kind: "months", label: "2 months", months: 2 },
    first12Months: true,
    evidence: [
      "Details of the alternative accommodation",
      "Evidence that it is suitable and available",
      "Tenant's circumstances and needs",
    ],
    prompts: [
      "What alternative accommodation is available?",
      "Why is it suitable for the tenant's needs?",
      "When is it available?",
    ],
    group: "other",
    warning: "Suitability is fact-specific. Take legal advice before serving.",
  },
  {
    id: "10",
    name: "Ground 10 — some rent unpaid",
    plain: "Some rent is unpaid at the date of service and at the hearing.",
    type: "discretionary",
    notice: { kind: "days", label: "4 weeks", days: 28 },
    first12Months: true,
    evidence: [
      "Rent statement showing the arrears",
      "Tenancy agreement",
      "Demand letters and responses",
    ],
    prompts: [
      "How much is owed?",
      "Which rent periods are unpaid?",
      "What have you done to recover the arrears?",
    ],
    group: "arrears",
  },
  {
    id: "11",
    name: "Ground 11 — persistent late payment",
    plain: "The tenant has persistently paid rent late, even if they are not currently in arrears.",
    type: "discretionary",
    notice: { kind: "days", label: "4 weeks", days: 28 },
    first12Months: true,
    evidence: [
      "Rent ledger showing late payments over time",
      "Reminders and correspondence",
      "Bank statements",
    ],
    prompts: [
      "How often has rent been late?",
      "What is the pattern?",
      "What reminders have you sent?",
    ],
    group: "arrears",
  },
  {
    id: "12",
    name: "Ground 12 — breach of tenancy",
    plain: "The tenant has breached a term of the tenancy other than paying rent.",
    type: "discretionary",
    notice: { kind: "days", label: "2 weeks", days: 14 },
    first12Months: true,
    evidence: [
      "Tenancy agreement clause relied on",
      "Photos, messages, witness statements",
      "Notice to remedy the breach, if appropriate",
    ],
    prompts: [
      "Which clause has been breached?",
      "What happened, and when?",
      "What evidence do you have?",
    ],
    group: "breach",
  },
  {
    id: "13",
    name: "Ground 13 — deterioration of the property",
    plain: "The tenant or someone in the household has allowed the property to deteriorate.",
    type: "discretionary",
    notice: { kind: "days", label: "2 weeks", days: 14 },
    first12Months: true,
    evidence: [
      "Check-in and check-out reports",
      "Photos and videos",
      "Repair invoices and contractor reports",
    ],
    prompts: [
      "What damage or deterioration has occurred?",
      "When was it discovered?",
      "What evidence do you have?",
    ],
    group: "breach",
  },
  {
    id: "14",
    name: "Ground 14 — nuisance or antisocial behaviour",
    plain: "The tenant or someone in the household is causing nuisance or annoyance, or using the property for criminal purposes.",
    type: "discretionary",
    notice: { kind: "immediate", label: "Immediate", days: 0 },
    first12Months: true,
    evidence: [
      "Incident log with dates and times",
      "Neighbour statements",
      "Council or police correspondence",
      "Noise recordings or photos",
    ],
    prompts: [
      "What incidents have occurred?",
      "Who was affected?",
      "What evidence do you have?",
    ],
    group: "asb",
    warning: "Court proceedings may begin immediately, but the judge has discretion.",
  },
  {
    id: "15",
    name: "Ground 15 — false statement",
    plain: "The tenant gave a false statement to obtain the tenancy.",
    type: "discretionary",
    notice: { kind: "days", label: "2 weeks", days: 14 },
    first12Months: true,
    evidence: [
      "The false statement or document",
      "The tenancy application",
      "Evidence that the statement was false and material",
    ],
    prompts: [
      "What statement was false?",
      "When was it made?",
      "How did you discover it was false?",
    ],
    group: "breach",
  },
];

export const groundById = new Map(grounds.map((ground) => [ground.id, ground]));

export function getGround(id: string): Ground | undefined {
  return groundById.get(id as GroundId);
}

export const commonGroundIds: GroundId[] = ["8", "10", "11", "1", "1A", "12", "14"];

export function groundsByGroup() {
  return {
    arrears: grounds.filter((ground) => ground.group === "arrears"),
    owner: grounds.filter((ground) => ground.group === "owner"),
    sale: grounds.filter((ground) => ground.group === "sale"),
    asb: grounds.filter((ground) => ground.group === "asb"),
    breach: grounds.filter((ground) => ground.group === "breach"),
    other: grounds.filter((ground) => ground.group === "other"),
  };
}
