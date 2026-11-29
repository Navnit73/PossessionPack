import { NextResponse } from "next/server";
import { getOrderByDownloadToken } from "@/lib/store";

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

  return new Response(new Uint8Array(zip.data), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="PossessionPack-${order.orderId}.zip"`,
      "Content-Length": String(zip.data.length),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
