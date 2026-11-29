import { NextResponse } from "next/server";
import { getOrderByDownloadToken } from "@/lib/store";
import { toUint8Array } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await getOrderByDownloadToken(token);
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "Download not found or has expired." }, { status: 404 });
  }
  if (order.downloadExpiresAt && new Date(order.downloadExpiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: "This download link has expired. Contact support with your order reference." }, { status: 410 });
  }
  if (order.documentsStatus !== "ready" || order.documents.length === 0) {
    return NextResponse.json({ error: "The pack is still being generated. Try again in a moment." }, { status: 409 });
  }

  const zip = order.documents.find((doc) => doc.contentType === "application/zip");
  if (!zip) {
    return NextResponse.json({ error: "The ZIP file is not available." }, { status: 404 });
  }

  const bytes = toUint8Array(zip.data);
  if (bytes.byteLength === 0) {
    return NextResponse.json({ error: "The ZIP file is empty or unreadable. Contact support." }, { status: 500 });
  }

  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="PossessionPack-${order.orderId}.zip"`,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
