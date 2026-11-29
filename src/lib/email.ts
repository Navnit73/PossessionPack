import { site } from "@/lib/site";

async function send(payload: Record<string, unknown>): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return response.ok;
  } catch {
    return false;
  }
}

const from = () => process.env.EMAIL_FROM || `PossessionPack <${site.helloEmail}>`;

export async function sendReceipt(receipt: {
  to: string;
  orderId: string;
  productName: string;
  amount: string;
  downloadUrl: string;
}): Promise<boolean> {
  return send({
    from: from(),
    reply_to: site.email,
    to: [receipt.to],
    subject: `Your ${receipt.productName} — ${receipt.orderId}`,
    html: `
      <div style="font-family:system-ui,sans-serif;line-height:1.6;color:#12211c;max-width:560px;margin:0 auto;padding:24px">
        <h1 style="font-family:Georgia,serif;color:#143d2e;margin:0 0 8px">Your pack is ready</h1>
        <p style="margin:0 0 20px">${receipt.productName} — ${receipt.amount}</p>
        <p><a href="${receipt.downloadUrl}" style="display:inline-block;background:#143d2e;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">Download your pack</a></p>
        <p style="font-size:14px;color:#5d6b65">Order: ${receipt.orderId}</p>
        <p style="font-size:14px;color:#5d6b65">The download link is valid for 30 days. Keep the PDFs with your tenancy records.</p>
        <hr style="border:none;border-top:1px solid #e2ddcf;margin:24px 0" />
        <p style="font-size:12px;color:#5d6b65">This pack is a document preparation aid, not legal advice. England only. ${site.url}</p>
      </div>
    `,
  });
}

export async function sendChecklist(email: string, url: string): Promise<boolean> {
  return send({
    from: from(),
    reply_to: site.email,
    to: [email],
    subject: "Your Section 8 validity checklist",
    html: `
      <div style="font-family:system-ui,sans-serif;line-height:1.6;color:#12211c;max-width:560px;margin:0 auto;padding:24px">
        <h1 style="font-family:Georgia,serif;color:#143d2e;margin:0 0 8px">The 12-point Section 8 checklist</h1>
        <p>You asked for the checklist from the free validity checker. Read it here:</p>
        <p><a href="${url}" style="display:inline-block;background:#143d2e;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">Read the checklist</a></p>
        <p style="font-size:14px;color:#5d6b65">This is general information, not legal advice. England only.</p>
      </div>
    `,
  });
}
