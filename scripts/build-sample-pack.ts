/**
 * Regenerates public/possessionpack-sample.pdf from the live PDF builder and rules engine,
 * using a generic example case and a "SAMPLE" watermark on every page.
 *
 *   pnpm sample:pdf
 *
 * Re-run after any change to the rules, the ground wording or the PDF design.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import type { Section8Case } from "@/lib/legal/section8";
import type { OrderRecord } from "@/lib/models";

// The footer shows the site domain; never bake "localhost" into a public file.
// Set before the app modules are imported, because src/lib/site.ts reads it at load time.
if (!process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")) {
  process.env.NEXT_PUBLIC_SITE_URL = "https://possessionpack.co.uk";
}

async function main() {
  const { calculateSection8, emptySection8Case } = await import("@/lib/legal/section8");
  const { buildSection8CompletePack } = await import("@/lib/pdf/section8");

  const sampleCase: Section8Case = {
    ...emptySection8Case(),
    landlordName: "Sample Landlord",
    landlordAddress: "1 Example Street, Leeds, LS1 1AA",
    propertyAddress: "4 Example Road, London",
    postcode: "SW1A 1AA",
    tenantNames: ["Sample Tenant One", "Sample Tenant Two"],
    tenancyStartDate: "2024-04-01",
    rentAmount: 1200,
    rentFrequency: "monthly",
    serviceDate: "2026-11-27",
    serviceMethod: "hand",
    grounds: [
      {
        id: "8",
        particulars:
          "The rent is £1,200 payable monthly in advance on the 1st of each month. No rent has been paid for August, September or November 2026, and £1,200 of the October 2026 rent is unpaid. A rent statement is attached.",
        arrearsAmount: 4800,
      },
      { id: "10", particulars: "Rent lawfully due is unpaid at the date of service, as set out under Ground 8.", arrearsAmount: 4800 },
      {
        id: "11",
        particulars:
          "Between September 2025 and July 2026 the rent was paid late in 7 of 11 months, by between 9 and 26 days. Reminder letters were sent each time.",
      },
    ],
  };

  const order = {
    orderId: "SAMPLE-0000",
    email: "sample@example.com",
    product: "section8",
    createdAt: new Date("2026-11-27T10:00:00Z"),
    paidAt: new Date("2026-11-27T10:00:00Z"),
  } as OrderRecord;

  const result = calculateSection8(sampleCase);
  const bytes = await buildSection8CompletePack(order, sampleCase, result, "SAMPLE · NOT FOR SERVICE");
  const out = path.join(process.cwd(), "public", "possessionpack-sample.pdf");
  writeFileSync(out, bytes);
  const pages = (await PDFDocument.load(bytes)).getPageCount();
  console.log(
    `Wrote ${out} (${pages} pages, ${Math.round(bytes.length / 1024)} KB, ${result.blockers.length} blockers, ${result.warnings.length} warnings)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
