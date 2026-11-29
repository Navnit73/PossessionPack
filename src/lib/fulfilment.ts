import type { OrderRecord } from "@/lib/models";
import { generatePack } from "@/lib/pdf/generate";
import { markDocumentsFailed, saveDocuments } from "@/lib/store";

export async function fulfilOrder(order: OrderRecord): Promise<OrderRecord> {
  if (order.documentsStatus === "ready" && order.documents.length > 0) return order;

  try {
    const documents = await generatePack(order);
    await saveDocuments(order.orderId, documents);
    return { ...order, documents, documentsStatus: "ready", status: "paid" };
  } catch (error) {
    await markDocumentsFailed(order.orderId);
    throw error;
  }
}
