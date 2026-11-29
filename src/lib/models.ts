import mongoose, { Schema, model, models } from "mongoose";

export type StoredDocument = {
  name: string;
  contentType: string;
  data: Buffer;
};

export type OrderRecord = {
  orderId: string;
  accessToken: string;
  downloadToken: string;
  product: "section8" | "rentIncrease";
  email: string;
  amount: number;
  currency: "GBP";
  status: "pending" | "paid" | "failed" | "refunded";
  caseData: unknown;
  calculation: unknown;
  provider: "dodo" | "mock";
  providerOrderId?: string;
  providerPaymentId?: string;
  paidAt?: Date;
  documentsStatus: "pending" | "ready" | "failed";
  documents: StoredDocument[];
  downloadExpiresAt: Date;
  marketingOptIn: boolean;
  consentAt: Date;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
};

const DocumentSchema = new Schema<StoredDocument>(
  {
    name: { type: String, required: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { _id: false },
);

const OrderSchema = new Schema<OrderRecord>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    accessToken: { type: String, required: true, unique: true, index: true },
    downloadToken: { type: String, required: true, unique: true, index: true },
    product: { type: String, enum: ["section8", "rentIncrease"], required: true },
    email: { type: String, required: true, lowercase: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "GBP" },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    caseData: { type: Schema.Types.Mixed, required: true },
    calculation: { type: Schema.Types.Mixed, required: true },
    provider: { type: String, enum: ["dodo", "mock"], required: true },
    providerOrderId: { type: String, index: true, sparse: true },
    providerPaymentId: { type: String, index: true, sparse: true },
    paidAt: { type: Date },
    documentsStatus: {
      type: String,
      enum: ["pending", "ready", "failed"],
      default: "pending",
    },
    documents: { type: [DocumentSchema], default: [] },
    downloadExpiresAt: { type: Date, required: true },
    marketingOptIn: { type: Boolean, default: false },
    consentAt: { type: Date, required: true },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true },
);

export const Order = models.Order || model<OrderRecord>("Order", OrderSchema);

export type LeadRecord = {
  email: string;
  source: string;
  readinessScore?: number;
  blockerCount?: number;
  marketingOptIn: boolean;
  createdAt: Date;
};

const LeadSchema = new Schema<LeadRecord>(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    source: { type: String, required: true },
    readinessScore: { type: Number },
    blockerCount: { type: Number },
    marketingOptIn: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Lead = models.Lead || model<LeadRecord>("Lead", LeadSchema);

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");

  const globalCache = globalThis as typeof globalThis & {
    __ppMongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
  };
  if (!globalCache.__ppMongoose) {
    globalCache.__ppMongoose = { conn: null, promise: null };
  }
  if (globalCache.__ppMongoose.conn && mongoose.connection.readyState === 1) return;
  if (!globalCache.__ppMongoose.promise) {
    globalCache.__ppMongoose.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB ?? "possessionpack",
        serverSelectionTimeoutMS: 8000,
      })
      .catch((error) => {
        if (globalCache.__ppMongoose) {
          globalCache.__ppMongoose.promise = null;
          globalCache.__ppMongoose.conn = null;
        }
        throw error;
      });
  }
  globalCache.__ppMongoose.conn = await globalCache.__ppMongoose.promise;
}
