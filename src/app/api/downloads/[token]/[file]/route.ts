import { NextResponse } from "next/server";
import { getOrderByDownloadToken } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await params;
  const order = await getOrderByDownloadToken(token);
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "Download not found or has expired." }, { status: 404 });
  }

  if (order.downloadExpiresAt && new Date(order.downloadExpiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: "This download link has expired." }, { status: 410 });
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

  return new Response(new Uint8Array(document.data), {
    headers: {
      "Content-Type": document.contentType,
      "Content-Disposition": `attachment; filename="${document.name}"`,
      "Content-Length": String(document.data.length),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
