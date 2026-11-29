import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation";
import { createLead } from "@/lib/store";
import { sendChecklist } from "@/lib/email";
import { absoluteUrl } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`lead:${ip}`, 10, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 422 });

  await createLead(parsed.data);
  void sendChecklist(parsed.data.email, absoluteUrl("/guides/section-8-validity-checklist"));

  return NextResponse.json({ ok: true });
}
