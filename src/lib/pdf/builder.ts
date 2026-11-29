import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

const A4: [number, number] = [595.28, 841.89];
const MARGIN = 52;
const CONTENT_WIDTH = A4[0] - MARGIN * 2;

const COLORS = {
  ink: rgb(0.07, 0.13, 0.11),
  forest: rgb(0.08, 0.24, 0.18),
  forestSoft: rgb(0.12, 0.33, 0.25),
  muted: rgb(0.36, 0.42, 0.39),
  line: rgb(0.89, 0.87, 0.81),
  paper: rgb(0.984, 0.973, 0.945),
  white: rgb(1, 1, 1),
  lime: rgb(0.79, 0.95, 0.48),
  red: rgb(0.71, 0.14, 0.09),
  amber: rgb(0.95, 0.72, 0.29),
  green: rgb(0.12, 0.48, 0.3),
  paleGreen: rgb(0.93, 0.97, 0.94),
  paleRed: rgb(0.99, 0.93, 0.92),
  paleAmber: rgb(1, 0.97, 0.89),
  paleGrey: rgb(0.96, 0.95, 0.92),
};

function safeText(value: string): string {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF\u00A3]/g, "");
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of safeText(text).split("\n")) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }
    const words = paragraph.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Break very long words
        if (font.widthOfTextAtSize(word, size) > maxWidth) {
          let chunk = "";
          for (const char of word) {
            if (font.widthOfTextAtSize(chunk + char, size) > maxWidth) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk += char;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export type CoverMeta = {
  brand: string;
  documentTitle: string;
  subtitle: string;
  orderId: string;
  preparedFor: string;
  property: string;
  generatedOn: string;
  badge?: string;
};

export type ChecklistItem = {
  label: string;
  status: "pass" | "warn" | "fail" | "todo";
  detail?: string;
};

export class PackPdf {
  private doc: PDFDocument;
  private page: PDFPage;
  private y: number;
  private regular: PDFFont;
  private bold: PDFFont;
  private pages: PDFPage[] = [];
  private docTitle: string;

  private constructor(doc: PDFDocument, regular: PDFFont, bold: PDFFont, docTitle: string) {
    this.doc = doc;
    this.regular = regular;
    this.bold = bold;
    this.docTitle = docTitle;
    this.page = doc.addPage(A4);
    this.pages.push(this.page);
    this.y = A4[1] - MARGIN;
    this.paintBackground(this.page);
  }

  static async create(docTitle: string): Promise<PackPdf> {
    const doc = await PDFDocument.create();
    const regular = await doc.embedFont(StandardFonts.Helvetica);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    doc.setTitle(docTitle);
    doc.setAuthor("PossessionPack");
    doc.setSubject("England landlord document preparation pack");
    doc.setCreator("PossessionPack");
    doc.setProducer("PossessionPack");
    return new PackPdf(doc, regular, bold, docTitle);
  }

  private paintBackground(page: PDFPage) {
    page.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: COLORS.paper });
  }

  private addPage() {
    this.page = this.doc.addPage(A4);
    this.pages.push(this.page);
    this.paintBackground(this.page);
    this.y = A4[1] - MARGIN;
    this.page.drawText(safeText(this.docTitle), {
      x: MARGIN,
      y: A4[1] - 30,
      size: 8,
      font: this.regular,
      color: COLORS.muted,
    });
    this.page.drawLine({
      start: { x: MARGIN, y: A4[1] - 38 },
      end: { x: A4[0] - MARGIN, y: A4[1] - 38 },
      thickness: 0.6,
      color: COLORS.line,
    });
    this.y = A4[1] - 60;
  }

  private ensure(space: number) {
    if (this.y - space < MARGIN + 26) {
      this.addPage();
    }
  }

  private drawParagraph(text: string, opts: { size?: number; color?: ReturnType<typeof rgb>; gap?: number; bold?: boolean } = {}) {
    const size = opts.size ?? 10.5;
    const font = opts.bold ? this.bold : this.regular;
    const lines = wrap(text, font, size, CONTENT_WIDTH);
    const lineHeight = size * 1.42;
    for (const line of lines) {
      this.ensure(lineHeight);
      if (line) {
        this.page.drawText(line, { x: MARGIN, y: this.y, size, font, color: opts.color ?? COLORS.ink });
      }
      this.y -= lineHeight;
    }
    this.y -= opts.gap ?? 6;
  }

  title(text: string, size = 24) {
    this.ensure(size * 2.2);
    const lines = wrap(text, this.bold, size, CONTENT_WIDTH);
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN, y: this.y, size, font: this.bold, color: COLORS.forest });
      this.y -= size * 1.12;
    }
    this.y -= 8;
  }

  sectionTitle(number: string, text: string) {
    this.ensure(40);
    this.page.drawText(safeText(number), {
      x: MARGIN,
      y: this.y,
      size: 9,
      font: this.bold,
      color: COLORS.forestSoft,
    });
    this.y -= 16;
    const lines = wrap(text, this.bold, 15, CONTENT_WIDTH);
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN, y: this.y, size: 15, font: this.bold, color: COLORS.forest });
      this.y -= 19;
    }
    this.page.drawLine({
      start: { x: MARGIN, y: this.y + 4 },
      end: { x: A4[0] - MARGIN, y: this.y + 4 },
      thickness: 1.2,
      color: COLORS.lime,
    });
    this.y -= 14;
  }

  subheading(text: string) {
    this.ensure(26);
    const lines = wrap(text, this.bold, 11.5, CONTENT_WIDTH);
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN, y: this.y, size: 11.5, font: this.bold, color: COLORS.ink });
      this.y -= 16;
    }
    this.y -= 4;
  }

  paragraph(text: string, opts?: { size?: number; color?: ReturnType<typeof rgb>; gap?: number }) {
    this.drawParagraph(text, opts);
  }

  small(text: string) {
    this.drawParagraph(text, { size: 8.5, color: COLORS.muted, gap: 4 });
  }

  kv(label: string, value: string, opts: { strong?: boolean } = {}) {
    const labelWidth = 145;
    const lines = wrap(value || "-", opts.strong ? this.bold : this.regular, 10, CONTENT_WIDTH - labelWidth);
    const height = Math.max(18, lines.length * 14 + 4);
    this.ensure(height);
    this.page.drawText(safeText(label).toUpperCase(), {
      x: MARGIN,
      y: this.y,
      size: 8,
      font: this.bold,
      color: COLORS.muted,
    });
    let ly = this.y;
    for (const line of lines) {
      this.page.drawText(line, {
        x: MARGIN + labelWidth,
        y: ly,
        size: 10,
        font: opts.strong ? this.bold : this.regular,
        color: COLORS.ink,
      });
      ly -= 14;
    }
    this.y -= height;
  }

  bullet(text: string, marker = "-") {
    const size = 10.2;
    const lines = wrap(text, this.regular, size, CONTENT_WIDTH - 16);
    const height = Math.max(16, lines.length * 14 + 3);
    this.ensure(height);
    this.page.drawText(marker, { x: MARGIN + 2, y: this.y, size, font: this.bold, color: COLORS.forestSoft });
    let ly = this.y;
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN + 16, y: ly, size, font: this.regular, color: COLORS.ink });
      ly -= 14;
    }
    this.y -= height;
  }

  numbered(index: number, text: string) {
    const size = 10.2;
    const lines = wrap(text, this.regular, size, CONTENT_WIDTH - 24);
    const height = Math.max(16, lines.length * 14 + 3);
    this.ensure(height);
    this.page.drawText(`${index}.`, { x: MARGIN + 2, y: this.y, size, font: this.bold, color: COLORS.forestSoft });
    let ly = this.y;
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN + 22, y: ly, size, font: this.regular, color: COLORS.ink });
      ly -= 14;
    }
    this.y -= height;
  }

  checklist(items: ChecklistItem[]) {
    for (const item of items) {
      const size = 9.6;
      const lines = wrap(item.label, this.regular, size, CONTENT_WIDTH - 30);
      const detailLines = item.detail ? wrap(item.detail, this.regular, 8.6, CONTENT_WIDTH - 30) : [];
      const height = Math.max(20, lines.length * 13 + detailLines.length * 11 + 8);
      this.ensure(height);
      const color =
        item.status === "pass"
          ? COLORS.green
          : item.status === "warn"
            ? COLORS.amber
            : item.status === "fail"
              ? COLORS.red
              : COLORS.muted;
      const mark = item.status === "pass" ? "OK" : item.status === "warn" ? "!" : item.status === "fail" ? "X" : "[ ]";
      this.page.drawText(mark, { x: MARGIN, y: this.y, size: 9, font: this.bold, color });
      let ly = this.y;
      for (const line of lines) {
        this.page.drawText(line, { x: MARGIN + 28, y: ly, size, font: this.regular, color: COLORS.ink });
        ly -= 13;
      }
      for (const line of detailLines) {
        this.page.drawText(line, { x: MARGIN + 28, y: ly, size: 8.6, font: this.regular, color: COLORS.muted });
        ly -= 11;
      }
      this.y -= height;
    }
  }

  table(headers: string[], rows: string[][], widths?: number[]) {
    const cols = headers.length;
    const colWidths = widths ?? Array(cols).fill(CONTENT_WIDTH / cols);
    const size = 8.6;
    const rowPadding = 6;
    const drawRow = (cells: string[], isHeader = false) => {
      const cellLines = cells.map((cell, i) => wrap(cell, isHeader ? this.bold : this.regular, size, colWidths[i] - 10));
      const height = Math.max(...cellLines.map((lines) => lines.length)) * 11 + rowPadding * 2;
      this.ensure(height);
      if (isHeader) {
        this.page.drawRectangle({
          x: MARGIN,
          y: this.y - height,
          width: CONTENT_WIDTH,
          height,
          color: COLORS.paleGrey,
        });
      }
      let x = MARGIN;
      for (let i = 0; i < cols; i++) {
        let ly = this.y - rowPadding - 8;
        for (const line of cellLines[i]) {
          this.page.drawText(line, {
            x: x + 5,
            y: ly,
            size,
            font: isHeader ? this.bold : this.regular,
            color: isHeader ? COLORS.forest : COLORS.ink,
          });
          ly -= 11;
        }
        x += colWidths[i];
      }
      this.page.drawLine({
        start: { x: MARGIN, y: this.y - height },
        end: { x: A4[0] - MARGIN, y: this.y - height },
        thickness: 0.5,
        color: COLORS.line,
      });
      this.y -= height;
    };
    drawRow(headers, true);
    for (const row of rows) drawRow(row);
    this.y -= 8;
  }

  noteBox(title: string, body: string, tone: "info" | "warn" | "danger" | "success" = "info") {
    const bg =
      tone === "danger"
        ? COLORS.paleRed
        : tone === "warn"
          ? COLORS.paleAmber
          : tone === "success"
            ? COLORS.paleGreen
            : COLORS.paleGrey;
    const accent =
      tone === "danger" ? COLORS.red : tone === "warn" ? COLORS.amber : tone === "success" ? COLORS.green : COLORS.forestSoft;
    const lines = wrap(body, this.regular, 9.2, CONTENT_WIDTH - 28);
    const height = 34 + lines.length * 13;
    this.ensure(height + 10);
    this.page.drawRectangle({
      x: MARGIN,
      y: this.y - height,
      width: CONTENT_WIDTH,
      height,
      color: bg,
      borderColor: COLORS.line,
      borderWidth: 0.6,
    });
    this.page.drawRectangle({ x: MARGIN, y: this.y - height, width: 4, height, color: accent });
    this.page.drawText(safeText(title), {
      x: MARGIN + 16,
      y: this.y - 17,
      size: 9.6,
      font: this.bold,
      color: COLORS.ink,
    });
    let ly = this.y - 32;
    for (const line of lines) {
      this.page.drawText(line, { x: MARGIN + 16, y: ly, size: 9.2, font: this.regular, color: COLORS.ink });
      ly -= 13;
    }
    this.y -= height + 12;
  }

  spacer(height = 12) {
    this.y -= height;
  }

  pageBreak() {
    this.addPage();
  }

  cover(meta: CoverMeta) {
    const page = this.page;
    const height = A4[1];
    page.drawRectangle({ x: 0, y: height - 210, width: A4[0], height: 210, color: COLORS.forest });
    page.drawRectangle({ x: 0, y: height - 216, width: A4[0], height: 6, color: COLORS.lime });
    page.drawText(safeText(meta.brand), {
      x: MARGIN,
      y: height - 66,
      size: 17,
      font: this.bold,
      color: COLORS.white,
    });
    page.drawText("ENGLAND ONLY", {
      x: A4[0] - MARGIN - 88,
      y: height - 64,
      size: 8.5,
      font: this.bold,
      color: COLORS.lime,
    });
    page.drawText(safeText(meta.badge ?? "PREPARATION PACK"), {
      x: MARGIN,
      y: height - 106,
      size: 9,
      font: this.bold,
      color: COLORS.lime,
    });

    let ty = height - 282;
    const titleLines = wrap(meta.documentTitle, this.bold, 32, CONTENT_WIDTH);
    for (const line of titleLines) {
      page.drawText(line, { x: MARGIN, y: ty, size: 32, font: this.bold, color: COLORS.forest });
      ty -= 36;
    }
    ty -= 8;
    const subLines = wrap(meta.subtitle, this.regular, 13, CONTENT_WIDTH - 40);
    for (const line of subLines) {
      page.drawText(line, { x: MARGIN, y: ty, size: 13, font: this.regular, color: COLORS.muted });
      ty -= 19;
    }

    const metaTop = 340;
    page.drawRectangle({
      x: MARGIN,
      y: metaTop - 118,
      width: CONTENT_WIDTH,
      height: 118,
      color: COLORS.white,
      borderColor: COLORS.line,
      borderWidth: 0.8,
    });
    const rows: Array<[string, string]> = [
      ["Order", meta.orderId],
      ["Prepared for", meta.preparedFor],
      ["Property", meta.property],
      ["Generated", meta.generatedOn],
    ];
    let ry = metaTop - 24;
    for (const [label, value] of rows) {
      page.drawText(label.toUpperCase(), { x: MARGIN + 18, y: ry, size: 7.5, font: this.bold, color: COLORS.muted });
      const valueLines = wrap(value, this.bold, 10, CONTENT_WIDTH - 150);
      let vy = ry;
      for (const line of valueLines.slice(0, 2)) {
        page.drawText(line, { x: MARGIN + 120, y: vy, size: 10, font: this.bold, color: COLORS.ink });
        vy -= 13;
      }
      ry -= 29;
    }

    const boxY = 118;
    page.drawRectangle({
      x: MARGIN,
      y: boxY,
      width: CONTENT_WIDTH,
      height: 92,
      color: COLORS.paleAmber,
      borderColor: COLORS.line,
      borderWidth: 0.6,
    });
    page.drawText("IMPORTANT — READ BEFORE SERVING", {
      x: MARGIN + 16,
      y: boxY + 70,
      size: 8.5,
      font: this.bold,
      color: COLORS.red,
    });
    const note =
      "This pack is a document preparation aid. It is not legal advice and it does not replace the prescribed government form. You must transfer the final wording onto the current Form 3A or Form 4A from GOV.UK and check it before service. Possession law is high-stakes and can change.";
    let ny = boxY + 52;
    for (const line of wrap(note, this.regular, 8.6, CONTENT_WIDTH - 32)) {
      page.drawText(line, { x: MARGIN + 16, y: ny, size: 8.6, font: this.regular, color: COLORS.ink });
      ny -= 12;
    }

    page.drawText("PossessionPack · possessionpack.co.uk", {
      x: MARGIN,
      y: 30,
      size: 8,
      font: this.regular,
      color: COLORS.muted,
    });
    this.y = 0;
  }

  async finish(): Promise<Uint8Array> {
    const total = this.pages.length;
    this.pages.forEach((page, index) => {
      if (index === 0) return;
      page.drawLine({
        start: { x: MARGIN, y: 42 },
        end: { x: A4[0] - MARGIN, y: 42 },
        thickness: 0.5,
        color: COLORS.line,
      });
      page.drawText("PossessionPack · Not legal advice · England only", {
        x: MARGIN,
        y: 28,
        size: 7.5,
        font: this.regular,
        color: COLORS.muted,
      });
      page.drawText(`Page ${index + 1} of ${total}`, {
        x: A4[0] - MARGIN - 60,
        y: 28,
        size: 7.5,
        font: this.regular,
        color: COLORS.muted,
      });
    });
    return this.doc.save();
  }
}
