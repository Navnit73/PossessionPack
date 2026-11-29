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
  | "15"
  | "17";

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
  /** The tick box this ground maps to in Form 3A question 4.1 (optional summary list). */
  form3aBox: string;
};

/** Form 3A question 4.1 tick boxes, verbatim from the May 2026 form. */
export const FORM_3A_BOXES = [
  "You have rent arrears of more than 13 weeks or 3 months (depending on whether your tenancy is weekly, fortnightly or monthly) (Ground 8)",
  "You have some unpaid rent or are persistently late paying rent (Grounds 10 or 11)",
  "Your landlord wants to use or sell the property (Grounds 1 or 1A)",
  "Your landlord wants to rent their property to new students or workers (Grounds 4A, 5A or 5C)",
  "Your landlord plans to re-develop their property (Ground 6)",
  "Antisocial behaviour or breach of other legal requirements (Grounds 7A or 14)",
  "You have breached the terms of your tenancy agreement (Ground 12)",
  "You have allowed the condition of the property or furniture to deteriorate (Grounds 13 or 15)",
  "You do not have the right to rent in the UK (Ground 7B)",
  "Other (ground(s) not listed above)",
] as const;

export const grounds: Ground[] = [
  {
    id: "1",
    name: "Ground 1 — landlord or family moving in",
    plain: "You or a close family member intend to live in the property as their main home.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: false,
    reletRestriction:
      "From the day you serve until 12 months after the date at question 2.1, you must not re-let the property (including as a holiday let or licence) or market it for letting. Breaching this can lead to a fine or prosecution.",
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
    form3aBox: FORM_3A_BOXES[2],
  },
  {
    id: "1A",
    name: "Ground 1A — landlord intends to sell",
    plain: "You intend to sell the property and need vacant possession.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: false,
    reletRestriction:
      "From the day you serve until 12 months after the date at question 2.1, you must not re-let the property (including as a holiday let or licence) or market it for letting. Breaching this can lead to a fine or prosecution.",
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
    form3aBox: FORM_3A_BOXES[2],
  },
  {
    id: "2",
    name: "Ground 2 — sale by mortgage lender",
    plain: "The property is mortgaged, the lender is entitled to exercise its power of sale and needs vacant possession to sell.",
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
    form3aBox: FORM_3A_BOXES[9],
  },
  {
    id: "4A",
    name: "Ground 4A — student HMO",
    plain: "The property is an HMO let to full-time students and you need it back for new students for the next academic year.",
    type: "mandatory",
    notice: { kind: "months", label: "4 months", months: 4 },
    first12Months: true,
    evidence: [
      "Tenancy agreement showing every tenant was (or was expected to become) a full-time student",
      "The written statement given before the tenancy was entered into, warning that Ground 4A might be used",
      "Evidence that the tenancy was entered into no more than 6 months before the tenants could move in",
      "HMO licence, if required",
    ],
    prompts: [
      "Is the property an HMO let to full-time students on a joint contract?",
      "Did you give the required notice at the start of the tenancy?",
      "Which academic year do you need the property for?",
    ],
    group: "other",
    warning:
      "Ground 4A only applies to student HMOs, needs a written statement given before the tenancy, and the relevant date must fall between 1 June and 30 September.",
    form3aBox: FORM_3A_BOXES[3],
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
    form3aBox: FORM_3A_BOXES[4],
  },
  {
    id: "6B",
    name: "Ground 6B — enforcement action",
    plain: "You need possession to comply with enforcement action, such as a banning order, an overcrowding improvement notice, a prohibition order, a refused or revoked licence, or planning enforcement.",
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
    warning: "This ground is unusual and the court may order you to pay the tenant compensation. Take legal advice before serving.",
    form3aBox: FORM_3A_BOXES[9],
  },
  {
    id: "7",
    name: "Ground 7 — death of the tenant",
    plain: "The tenancy has passed to someone under the former tenant's will or intestacy, and that person is not entitled to succeed to it.",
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
    warning:
      "Proceedings must normally begin within 12 months of the tenant's death (or of when you became aware of it, if the court allows). This ground usually cannot be used against someone who lived there as their main home before the death.",
    form3aBox: FORM_3A_BOXES[9],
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
    warning:
      "Court proceedings may begin immediately after service, but the court cannot make a possession order until 14 days have passed. A conviction or finding under appeal does not count.",
    form3aBox: FORM_3A_BOXES[5],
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
      "Ground 8 is assessed at both service and the hearing. Universal Credit housing payments the tenant has not yet received are ignored when counting the arrears.",
    form3aBox: FORM_3A_BOXES[0],
  },
  {
    id: "9",
    name: "Ground 9 — suitable alternative accommodation",
    plain: "Suitable alternative accommodation is, or will be, available for the tenant when the possession order takes effect.",
    type: "discretionary",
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
    warning: "Suitability is fact-specific and the court must also find it reasonable to order possession. Take legal advice before serving.",
    form3aBox: FORM_3A_BOXES[9],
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
    form3aBox: FORM_3A_BOXES[1],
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
    form3aBox: FORM_3A_BOXES[1],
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
    form3aBox: FORM_3A_BOXES[6],
  },
  {
    id: "13",
    name: "Ground 13 — deterioration of the property",
    plain: "The condition of the property or the common parts has deteriorated because of the tenant or someone living there.",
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
    form3aBox: FORM_3A_BOXES[7],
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
    warning:
      "Court proceedings may begin immediately after service, but this is a discretionary ground: the court must also find it reasonable to order possession.",
    form3aBox: FORM_3A_BOXES[5],
  },
  {
    id: "15",
    name: "Ground 15 — deterioration of furniture",
    plain: "Furniture provided under the tenancy has deteriorated because of ill-treatment by the tenant or someone living there.",
    type: "discretionary",
    notice: { kind: "days", label: "2 weeks", days: 14 },
    first12Months: true,
    evidence: [
      "Inventory and check-in report listing the furniture and its condition",
      "Dated photos of the damage",
      "Repair or replacement quotes and invoices",
    ],
    prompts: [
      "Which furniture has been damaged?",
      "What condition was it in at the start of the tenancy?",
      "What evidence do you have?",
    ],
    group: "breach",
    form3aBox: FORM_3A_BOXES[7],
  },
  {
    id: "17",
    name: "Ground 17 — false statement",
    plain: "You were induced to grant the tenancy by a false statement made knowingly or recklessly by the tenant, or by someone acting at the tenant's instigation.",
    type: "discretionary",
    notice: { kind: "days", label: "2 weeks", days: 14 },
    first12Months: true,
    evidence: [
      "The false statement or document",
      "The tenancy application and referencing",
      "Evidence that the statement was false and that it led you to grant the tenancy",
    ],
    prompts: [
      "What statement was false?",
      "When and by whom was it made?",
      "How did you discover it was false, and why did it matter to your decision?",
    ],
    group: "breach",
    form3aBox: FORM_3A_BOXES[9],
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
