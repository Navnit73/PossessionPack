import { NextResponse } from "next/server";
import { getOrderByDownloadToken } from "@/lib/store";
import { sanitiseFilename, toUint8Array } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await params;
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

  let decoded: string;
  try {
    decoded = decodeURIComponent(file);
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
  const document = order.documents.find((doc) => doc.name === decoded);
  if (!document) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const bytes = toUint8Array(document.data);
  if (bytes.byteLength === 0) {
    return NextResponse.json({ error: "File data is empty or unreadable. Contact support." }, { status: 500 });
  }
  const safeName = sanitiseFilename(document.name.replace(/\.[^.]+$/, "")) + (document.name.endsWith(".zip") ? ".zip" : ".pdf");

  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": document.contentType,
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
