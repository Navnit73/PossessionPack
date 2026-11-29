import JSZip from "jszip";
import type { OrderRecord, StoredDocument } from "@/lib/models";
import { calculateSection8, emptySection8Case, type Section8Case } from "@/lib/legal/section8";
import { calculateRentIncrease, emptyRentIncreaseCase, type RentIncreaseCase } from "@/lib/legal/rent-increase";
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
    "Start with the file beginning 00-: it is the complete pack in one PDF, with a contents page.",
    "The other PDFs are the same sections as separate files, for printing or sharing.",
    "",
    "1. Read the case summary and the checklist. Fix any blockers before serving.",
    "2. Download the current prescribed form from https://www.gov.uk/guidance/assured-tenancy-forms",
    `   (${order.product === "section8" ? "Form 3A" : "Form 4A"}, version 05.26 or later).`,
    "3. Copy each answer from the completion sheet into the matching numbered question.",
    ...(order.product === "section8"
      ? ["4. Copy the official legal wording for each ground (printed in the completion sheet) into question 4.2."]
      : ["4. Check the start date at question 4.6 falls on a rent day."]),
    "5. Sign and date the form, serve every tenant, and complete the service record.",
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

  // Recalculate from the stored answers so every pack uses the current rules engine and
  // older orders (saved before new fields existed) pick up safe defaults.
  if (order.product === "section8") {
    const c: Section8Case = { ...emptySection8Case(), ...(order.caseData as Partial<Section8Case>) };
    files = await buildSection8Documents(order, c, calculateSection8(c));
  } else {
    const c: RentIncreaseCase = { ...emptyRentIncreaseCase(), ...(order.caseData as Partial<RentIncreaseCase>) };
    files = await buildRentIncreaseDocuments(order, c, calculateRentIncrease(c));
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
