import { z } from "zod";
import { grounds, type GroundId } from "@/lib/legal/grounds";

const groundIdSchema = z.enum(grounds.map((ground) => ground.id) as [GroundId, ...GroundId[]]);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date");
const name = z.string().trim().min(2, "Enter a full name").max(120);
const text = (max = 2000) => z.string().trim().max(max).default("");

export const groundSelectionSchema = z.object({
  id: groundIdSchema,
  particulars: z.string().trim().max(4000).default(""),
  arrearsAmount: z.coerce.number().min(0).max(10_000_000).optional(),
});

export const section8CaseSchema = z.object({
  landlordName: z.string().trim().min(2, "Enter your name").max(120),
  landlordAddress: z.string().trim().min(5, "Enter your correspondence address").max(300),
  landlordPhone: z.string().trim().max(40).default(""),
  landlordEmail: z.union([z.string().trim().email("Enter a valid email address").max(200), z.literal("")]).default(""),
  signatoryCapacity: z.enum(["landlord", "agent"]).default("landlord"),
  propertyAddress: z.string().trim().min(5, "Enter the property address").max(300),
  postcode: z.string().trim().min(5, "Enter the postcode").max(12),
  propertyInEngland: z.boolean(),
  tenancyType: z.enum(["assured", "other"]),
  tenantNames: z.array(name).min(1, "Add at least one tenant").max(12),
  tenancyStartDate: isoDate,
  rentAmount: z.coerce.number().positive("Enter the rent").max(1_000_000),
  rentFrequency: z.enum(["monthly", "weekly", "fortnightly"]),
  depositTaken: z.boolean(),
  depositProtected: z.boolean(),
  prescribedInfoGiven: z.boolean(),
  epcGiven: z.boolean(),
  gasSafetyGiven: z.boolean(),
  eicrGiven: z.boolean(),
  licensingRequired: z.boolean(),
  licensingConfirmed: z.boolean(),
  informationSheetGiven: z.boolean(),
  writtenStatementGiven: z.boolean(),
  retaliatoryComplaint: z.boolean(),
  serviceDate: isoDate,
  serviceMethod: z.enum(["hand", "post", "email"]),
  emailServiceAgreed: z.boolean(),
  grounds: z.array(groundSelectionSchema).min(1, "Choose at least one ground").max(6),
  additionalFacts: text(4000),
  studentHmo: z.boolean(),
  studentNoticeGiven: z.boolean(),
  asbEvidence: text(4000),
  breathingSpace: z.boolean().default(false),
});

export const rentIncreaseCaseSchema = z.object({
  landlordName: z.string().trim().min(2, "Enter your name").max(120),
  landlordAddress: z.string().trim().min(5, "Enter your correspondence address").max(300),
  landlordPhone: z.string().trim().max(40).default(""),
  landlordEmail: z.union([z.string().trim().email("Enter a valid email address").max(200), z.literal("")]).default(""),
  signatoryCapacity: z.enum(["landlord", "agent"]).default("landlord"),
  propertyAddress: z.string().trim().min(5, "Enter the property address").max(300),
  postcode: z.string().trim().min(5, "Enter the postcode").max(12),
  propertyInEngland: z.boolean(),
  tenantNames: z.array(name).min(1, "Add at least one tenant").max(12),
  tenancyStartDate: isoDate,
  currentRent: z.coerce.number().positive("Enter the current rent").max(1_000_000),
  rentFrequency: z.enum(["monthly", "weekly", "fortnightly"]),
  lastIncreaseDate: z.union([isoDate, z.literal("")]).default(""),
  firstIncreaseAfter2003Date: z.union([isoDate, z.literal("")]).default(""),
  billsIncludedInRent: z.boolean().default(false),
  proposedRent: z.coerce.number().positive("Enter the proposed rent").max(1_000_000),
  serviceDate: isoDate,
  serviceMethod: z.enum(["hand", "post", "email"]),
  emailServiceAgreed: z.boolean(),
});

export const createOrderSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(200),
  product: z.enum(["section8", "rentIncrease"]),
  caseData: z.unknown(),
  marketingOptIn: z.boolean().optional().default(false),
  consent: z.boolean().refine((value) => value === true, {
    message: "You must agree to the terms and immediate download.",
  }),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(4).max(40),
  accessToken: z.string().min(16).max(120),
  razorpay_order_id: z.string().min(4).max(120),
  razorpay_payment_id: z.string().min(4).max(120),
  razorpay_signature: z.string().min(20).max(200),
});

export const mockPaymentSchema = z.object({
  orderId: z.string().min(4).max(40),
  accessToken: z.string().min(16).max(120),
});

export const leadSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(200),
  source: z.enum(["checker", "guide", "pricing", "footer"]).default("checker"),
  readinessScore: z.coerce.number().min(0).max(100).optional(),
  blockerCount: z.coerce.number().min(0).max(50).optional(),
  marketingOptIn: z.boolean().optional().default(false),
});

export const lookupSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(200),
  orderRef: z.string().trim().min(4).max(40),
});

export const adminQuerySchema = z.object({
  token: z.string().min(8).max(200),
});

export type Section8CaseInput = z.infer<typeof section8CaseSchema>;
export type RentIncreaseCaseInput = z.infer<typeof rentIncreaseCaseSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
