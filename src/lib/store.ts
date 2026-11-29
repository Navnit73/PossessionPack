import { randomHex, randomOrderId, timingSafeEqual } from "@/lib/tokens";
import { connectDB, Lead, Order, type OrderRecord, type StoredDocument } from "@/lib/models";
import { getProduct, type ProductId } from "@/lib/products";

export type CreateOrderParams = {
  product: ProductId;
  email: string;
  caseData: unknown;
  calculation: unknown;
  marketingOptIn: boolean;
  ip?: string;
  userAgent?: string;
};

type MemoryState = {
  orders: Map<string, OrderRecord>;
  leads: Array<{
    email: string;
    source: string;
    readinessScore?: number;
    blockerCount?: number;
    marketingOptIn: boolean;
    createdAt: Date;
  }>;
};

const globalStore = globalThis as typeof globalThis & { __ppMemory?: MemoryState };
function memory(): MemoryState {
  if (!globalStore.__ppMemory) {
    globalStore.__ppMemory = { orders: new Map(), leads: [] };
  }
  return globalStore.__ppMemory;
}

export function usingMongo(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function createOrder(params: CreateOrderParams): Promise<OrderRecord> {
  const product = getProduct(params.product);
  const now = new Date();
  const record: OrderRecord = {
    orderId: randomOrderId(),
    accessToken: randomHex(24),
    downloadToken: randomHex(24),
    product: params.product,
    email: params.email.toLowerCase(),
    amount: product.price,
    currency: "GBP",
    status: "pending",
    caseData: params.caseData,
    calculation: params.calculation,
    provider: process.env.PAYMENTS_MODE === "dodo" ? "dodo" : "mock",
    documentsStatus: "pending",
    documents: [],
    downloadExpiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
    marketingOptIn: params.marketingOptIn,
    consentAt: now,
    ip: params.ip,
    userAgent: params.userAgent,
    createdAt: now,
    updatedAt: now,
  };

  if (usingMongo()) {
    await connectDB();
    const created = await Order.create(record);
    return created.toObject() as unknown as OrderRecord;
  }

  memory().orders.set(record.orderId, record);
  return record;
}

export async function getOrderByOrderId(orderId: string): Promise<OrderRecord | null> {
  if (usingMongo()) {
    await connectDB();
    return (await Order.findOne({ orderId }).lean().exec()) as unknown as OrderRecord | null;
  }
  return memory().orders.get(orderId) ?? null;
}

export async function getOrderByAccessToken(orderId: string, accessToken: string): Promise<OrderRecord | null> {
  const order = await getOrderByOrderId(orderId);
  if (!order) return null;
  if (!timingSafeEqual(order.accessToken, accessToken)) return null;
  return order;
}

export async function getOrderByDownloadToken(token: string): Promise<OrderRecord | null> {
  if (usingMongo()) {
    await connectDB();
    return (await Order.findOne({ downloadToken: token }).lean().exec()) as unknown as OrderRecord | null;
  }
  for (const order of memory().orders.values()) {
    if (order.downloadToken === token) return order;
  }
  return null;
}

export async function getOrderByProviderOrderId(providerOrderId: string): Promise<OrderRecord | null> {
  if (usingMongo()) {
    await connectDB();
    return (await Order.findOne({ providerOrderId }).lean().exec()) as unknown as OrderRecord | null;
  }
  for (const order of memory().orders.values()) {
    if (order.providerOrderId === providerOrderId) return order;
  }
  return null;
}

export async function setProviderOrderId(orderId: string, providerOrderId: string): Promise<void> {
  if (usingMongo()) {
    await connectDB();
    await Order.updateOne({ orderId }, { $set: { providerOrderId } });
    return;
  }
  const order = memory().orders.get(orderId);
  if (order) {
    order.providerOrderId = providerOrderId;
    order.updatedAt = new Date();
  }
}

export async function markPaid(input: {
  orderId: string;
  providerPaymentId: string;
  provider: "dodo" | "mock";
}): Promise<{ order: OrderRecord; justPaid: boolean } | null> {
  const now = new Date();
  if (usingMongo()) {
    await connectDB();
    const updated = await Order.findOneAndUpdate(
      { orderId: input.orderId, status: { $in: ["pending", "failed"] } },
      {
        $set: {
          status: "paid",
          paidAt: now,
          providerPaymentId: input.providerPaymentId,
          provider: input.provider,
        },
      },
      { new: true },
    )
      .lean()
      .exec();
    if (updated) {
      return { order: updated as unknown as OrderRecord, justPaid: true };
    }
    const existing = await Order.findOne({ orderId: input.orderId }).lean().exec();
    if (!existing) return null;
    return { order: existing as unknown as OrderRecord, justPaid: false };
  }

  const order = memory().orders.get(input.orderId);
  if (!order) return null;
  if (order.status === "pending" || order.status === "failed") {
    order.status = "paid";
    order.paidAt = now;
    order.providerPaymentId = input.providerPaymentId;
    order.provider = input.provider;
    order.updatedAt = now;
    return { order, justPaid: true };
  }
  return { order, justPaid: false };
}

export async function markRefunded(orderId: string): Promise<void> {
  if (usingMongo()) {
    await connectDB();
    await Order.updateOne({ orderId }, { $set: { status: "refunded" } });
    return;
  }
  const order = memory().orders.get(orderId);
  if (order) {
    order.status = "refunded";
    order.updatedAt = new Date();
  }
}

export async function getOrderByProviderPaymentId(providerPaymentId: string): Promise<OrderRecord | null> {
  if (usingMongo()) {
    await connectDB();
    return (await Order.findOne({ providerPaymentId }).lean().exec()) as unknown as OrderRecord | null;
  }
  for (const order of memory().orders.values()) {
    if (order.providerPaymentId === providerPaymentId) return order;
  }
  return null;
}

export async function saveDocuments(orderId: string, documents: StoredDocument[]): Promise<void> {
  if (usingMongo()) {
    await connectDB();
    await Order.updateOne({ orderId }, { $set: { documents, documentsStatus: "ready" } });
    return;
  }
  const order = memory().orders.get(orderId);
  if (order) {
    order.documents = documents;
    order.documentsStatus = "ready";
    order.updatedAt = new Date();
  }
}

export async function markDocumentsFailed(orderId: string): Promise<void> {
  if (usingMongo()) {
    await connectDB();
    await Order.updateOne({ orderId }, { $set: { documentsStatus: "failed" } });
    return;
  }
  const order = memory().orders.get(orderId);
  if (order) {
    order.documentsStatus = "failed";
    order.updatedAt = new Date();
  }
}

export async function findOrderByEmailAndRef(email: string, orderRef: string): Promise<OrderRecord | null> {
  const normalisedEmail = email.toLowerCase().trim();
  const ref = orderRef.trim().toUpperCase();
  if (usingMongo()) {
    await connectDB();
    return (await Order.findOne({
      email: normalisedEmail,
      orderId: ref,
      status: "paid",
    })
      .lean()
      .exec()) as unknown as OrderRecord | null;
  }
  for (const order of memory().orders.values()) {
    if (order.email === normalisedEmail && order.orderId === ref && order.status === "paid") return order;
  }
  return null;
}

export async function createLead(input: {
  email: string;
  source: string;
  readinessScore?: number;
  blockerCount?: number;
  marketingOptIn: boolean;
}): Promise<void> {
  if (usingMongo()) {
    await connectDB();
    await Lead.create({ ...input, email: input.email.toLowerCase() });
    return;
  }
  memory().leads.push({ ...input, email: input.email.toLowerCase(), createdAt: new Date() });
}

export async function listRecentOrders(limit = 50): Promise<OrderRecord[]> {
  if (usingMongo()) {
    await connectDB();
    return (await Order.find({}).sort({ createdAt: -1 }).limit(limit).lean().exec()) as unknown as OrderRecord[];
  }
  return Array.from(memory().orders.values())
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export async function orderStats(): Promise<{
  orders: number;
  paid: number;
  revenue: number;
  leads: number;
}> {
  if (usingMongo()) {
    await connectDB();
    const [orders, paid, leads, revenueAgg] = await Promise.all([
      Order.countDocuments({}),
      Order.countDocuments({ status: "paid" }),
      Lead.countDocuments({}),
      Order.aggregate([{ $match: { status: "paid" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    ]);
    return { orders, paid, revenue: revenueAgg[0]?.total ?? 0, leads };
  }
  const orders = Array.from(memory().orders.values());
  return {
    orders: orders.length,
    paid: orders.filter((order) => order.status === "paid").length,
    revenue: orders.filter((order) => order.status === "paid").reduce((sum, order) => sum + order.amount, 0),
    leads: memory().leads.length,
  };
}
