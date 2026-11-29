import JSZip from "jszip";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import type { Section8Case, Section8Result } from "@/lib/legal/section8";
import type { RentIncreaseCase, RentIncreaseResult } from "@/lib/legal/rent-increase";
import { buildSection8Documents } from "@/lib/pdf/section8";
import { buildRentIncreaseDocuments } from "@/lib/pdf/rent-increase";
import { site } from "@/lib/site";

function readme(order: OrderRecord, files: StoredDocument[]): string {
  return [
    `${site.name} — ${order.product === "section8" ? "Section 8 Notice Pack" : "Rent Increase Pack (Form 4A)"}`,
    `Order: ${order.orderId}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "WHAT IS IN THIS PACK",
    ...files.map((file) => `- ${file.name}`),
    "",
    "HOW TO USE IT",
    "1. Read the case summary and the validity checklist first.",
    "2. Download the current prescribed form from GOV.UK (Form 3A or Form 4A).",
    "3. Copy the facts, dates and particulars from the completion sheet onto the official form.",
    "4. Copy the statutory ground wording from the official GOV.UK legal-wording document.",
    "5. Serve the notice, complete the certificate of service, and keep the evidence.",
    "",
    "IMPORTANT",
    "This pack is a document preparation aid. It is not legal advice and it does not replace the prescribed government form.",
    "Possession law is high-stakes and can change. Check GOV.UK and take advice from a housing solicitor for contested or unusual cases.",
    "Do not use illegal eviction methods. Do not change the locks or remove belongings without a court order.",
    "",
    `Questions: ${site.email}`,
    site.url,
  ].join("\n");
}

export async function generatePack(order: OrderRecord): Promise<StoredDocument[]> {
  let files: StoredDocument[];

  if (order.product === "section8") {
    files = await buildSection8Documents(
      order,
      order.caseData as Section8Case,
      order.calculation as Section8Result,
    );
  } else {
    files = await buildRentIncreaseDocuments(
      order,
      order.caseData as RentIncreaseCase,
      order.calculation as RentIncreaseResult,
    );
  }

  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.name, file.data);
  }
  zip.file("README.txt", readme(order, files));
  const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });

  return [
    ...files,
    {
      name: `PossessionPack-${order.orderId}.zip`,
      contentType: "application/zip",
      data: zipBuffer,
    },
  ];
}
