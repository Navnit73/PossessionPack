import { LineCapStyle, PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";

const A4: [number, number] = [595.28, 841.89];
const MARGIN = 50;
const CONTENT_WIDTH = A4[0] - MARGIN * 2;
const TOP = A4[1] - 74; // first baseline below the running header
const BOTTOM = 64; // keep clear of the running footer

export const COLORS = {
  ink: rgb(0.09, 0.13, 0.12),
  body: rgb(0.2, 0.24, 0.23),
  forest: rgb(0.078, 0.239, 0.18),
  forestSoft: rgb(0.16, 0.36, 0.28),
  muted: rgb(0.42, 0.46, 0.44),
  line: rgb(0.84, 0.85, 0.82),
  hairline: rgb(0.91, 0.92, 0.9),
  white: rgb(1, 1, 1),
  lime: rgb(0.79, 0.95, 0.48),
  limeSoft: rgb(0.94, 0.98, 0.86),
  red: rgb(0.7, 0.16, 0.12),
  amber: rgb(0.66, 0.43, 0.02),
  green: rgb(0.1, 0.45, 0.28),
  paleGreen: rgb(0.92, 0.97, 0.93),
  paleRed: rgb(0.99, 0.93, 0.92),
  paleAmber: rgb(1, 0.96, 0.86),
  paleGrey: rgb(0.955, 0.958, 0.95),
  fieldFill: rgb(0.985, 0.988, 0.98),
};

// Characters Helvetica (WinAnsi) can encode beyond Latin-1.
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

export function safeText(value: string): string {
  return (value ?? "")
    .replace(/ /g, " ")
    .replace(/[‐‑]/g, "-")
    .replace(/→/g, "->")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/[✓✔]/g, "")
    .replace(/\t/g, "    ")
    .split("")
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return ch === "\n" || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRA.has(ch);
    })
    .join("");
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of safeText(text).split("\n")) {
    if (!paragraph.trim()) {
      lines.push("");
      continue;
    }
    const words = paragraph.split(/ +/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
        continue;
      }
      if (current) lines.push(current);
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
    if (current) lines.push(current);
  }
  return lines;
}

function roundedRectPath(width: number, height: number, r: number): string {
  const rr = Math.max(0, Math.min(r, width / 2, height / 2));
  return [
    `M ${rr} 0`,
    `H ${width - rr}`,
    `Q ${width} 0 ${width} ${rr}`,
    `V ${height - rr}`,
    `Q ${width} ${height} ${width - rr} ${height}`,
    `H ${rr}`,
    `Q 0 ${height} 0 ${height - rr}`,
    `V ${rr}`,
    `Q 0 0 ${rr} 0`,
    "Z",
  ].join(" ");
}

export type DocMeta = {
  brand: string;
  packName: string; // e.g. "Section 8 Notice Pack"
  orderId: string;
  preparedOn: string;
  rulesReviewed: string;
  site: string;
  /** Diagonal watermark on every page (used for the public sample). */
  watermark?: string;
};

export type CoverMeta = {
  eyebrow: string;
  title: string;
  subtitle: string;
  details: Array<[string, string]>;
  keyDates?: KeyDate[];
  status?: { tone: Tone; label: string; detail: string };
};

export type KeyDate = { label: string; value: string; note?: string; highlight?: boolean };
export type Tone = "info" | "warn" | "danger" | "success";

export type ChecklistItem = {
  label: string;
  status: "pass" | "warn" | "fail" | "todo";
  detail?: string;
};

type Mark = { title: string; page: number; level: 0 | 1 };

export class PackPdf {
  readonly doc: PDFDocument;
  private page!: PDFPage;
  private y = TOP;
  private regular!: PDFFont;
  private bold!: PDFFont;
  private oblique!: PDFFont;
  private pages: PDFPage[] = [];
  private coverPages = new Set<PDFPage>();
  private runningTitle: string;
  private marks: Mark[] = [];
  private contentsPage: PDFPage | null = null;

  private constructor(doc: PDFDocument, private meta: DocMeta, runningTitle: string) {
    this.doc = doc;
    this.runningTitle = runningTitle;
  }

  static async create(runningTitle: string, meta: DocMeta): Promise<PackPdf> {
    const doc = await PDFDocument.create();
    const pdf = new PackPdf(doc, meta, runningTitle);
    pdf.regular = await doc.embedFont(StandardFonts.Helvetica);
    pdf.bold = await doc.embedFont(StandardFonts.HelveticaBold);
    pdf.oblique = await doc.embedFont(StandardFonts.HelveticaOblique);
    doc.setTitle(`${meta.packName} — ${runningTitle}`);
    doc.setAuthor(meta.brand);
    doc.setSubject(`${meta.packName} · Order ${meta.orderId}`);
    doc.setKeywords(["England", "landlord", "Renters' Rights Act 2025", meta.packName]);
    doc.setCreator(meta.brand);
    doc.setProducer(meta.brand);
    doc.setLanguage("en-GB");
    doc.setCreationDate(new Date());
    pdf.newPage();
    return pdf;
  }

  // ---------------------------------------------------------------- pages

  private newPage() {
    this.page = this.doc.addPage(A4);
    this.pages.push(this.page);
    this.y = TOP;
  }

  setRunningTitle(title: string) {
    this.runningTitle = title;
  }

  pageBreak() {
    this.newPage();
  }

  /** Start a fresh page unless the current one is still empty. */
  freshPage() {
    if (this.y < TOP - 1) this.newPage();
  }

  private ensure(space: number) {
    if (this.y - space < BOTTOM) this.newPage();
  }

  get remaining() {
    return this.y - BOTTOM;
  }

  /** Record a contents entry at the current page. */
  mark(title: string, level: 0 | 1 = 0) {
    this.marks.push({ title, page: this.pages.indexOf(this.page), level });
  }

  /** Reserve the current page for a contents list, drawn in finish(). */
  reserveContents() {
    this.contentsPage = this.page;
    this.newPage();
  }

  // ---------------------------------------------------------- primitives

  private text(value: string, x: number, y: number, size: number, font: PDFFont, color: RGB = COLORS.ink) {
    const clean = safeText(value);
    if (clean) this.page.drawText(clean, { x, y, size, font, color });
  }

  private rounded(x: number, yTop: number, width: number, height: number, r: number, opts: { fill?: RGB; border?: RGB; borderWidth?: number }) {
    this.page.drawSvgPath(roundedRectPath(width, height, r), {
      x,
      y: yTop,
      color: opts.fill,
      borderColor: opts.border,
      borderWidth: opts.border ? opts.borderWidth ?? 0.8 : 0,
    });
  }

  private checkbox(x: number, yBaseline: number, checked: boolean, size = 9) {
    const top = yBaseline + size - 1.5;
    this.rounded(x, top, size, size, 1.6, { fill: COLORS.white, border: COLORS.forestSoft, borderWidth: 0.9 });
    if (checked) {
      this.page.drawSvgPath(`M ${size * 0.2} ${size * 0.52} L ${size * 0.42} ${size * 0.76} L ${size * 0.82} ${size * 0.24}`, {
        x,
        y: top,
        borderColor: COLORS.forest,
        borderWidth: 1.5,
      });
    }
  }

  private pill(label: string, x: number, yBaseline: number, tone: "pass" | "warn" | "fail" | "todo") {
    const size = 6.8;
    const width = this.bold.widthOfTextAtSize(label, size) + 10;
    const fill = tone === "pass" ? COLORS.paleGreen : tone === "warn" ? COLORS.paleAmber : tone === "fail" ? COLORS.paleRed : COLORS.paleGrey;
    const color = tone === "pass" ? COLORS.green : tone === "warn" ? COLORS.amber : tone === "fail" ? COLORS.red : COLORS.muted;
    this.rounded(x, yBaseline + 8.4, width, 11.5, 5.75, { fill });
    this.text(label, x + 5, yBaseline + 0.6, size, this.bold, color);
    return width;
  }

  // ------------------------------------------------------------ headings

  /** Page title at the top of a document section. */
  title(text: string, intro?: string) {
    this.ensure(70);
    for (const line of wrap(text, this.bold, 21, CONTENT_WIDTH)) {
      this.text(line, MARGIN, this.y, 21, this.bold, COLORS.forest);
      this.y -= 25;
    }
    this.page.drawRectangle({ x: MARGIN, y: this.y + 12, width: 36, height: 3, color: COLORS.lime });
    this.y -= 8;
    if (intro) this.paragraph(intro, { color: COLORS.body, size: 10.2 });
    this.y -= 4;
  }

  sectionTitle(number: string, text: string, opts: { mark?: boolean } = {}) {
    this.ensure(64);
    this.y -= 4;
    const chip = 20;
    this.rounded(MARGIN, this.y + 14, chip, chip, 4, { fill: COLORS.forest });
    const numWidth = this.bold.widthOfTextAtSize(number, 8.5);
    this.text(number, MARGIN + (chip - numWidth) / 2, this.y + 1, 8.5, this.bold, COLORS.lime);
    const lines = wrap(text, this.bold, 13.5, CONTENT_WIDTH - 32);
    for (const line of lines) {
      this.text(line, MARGIN + 30, this.y + 1, 13.5, this.bold, COLORS.ink);
      this.y -= 17;
    }
    this.page.drawLine({
      start: { x: MARGIN, y: this.y + 7 },
      end: { x: A4[0] - MARGIN, y: this.y + 7 },
      thickness: 0.6,
      color: COLORS.line,
    });
    this.y -= 10;
    if (opts.mark) this.mark(text, 1);
  }

  subheading(text: string) {
    this.ensure(30);
    this.y -= 2;
    for (const line of wrap(text, this.bold, 10.8, CONTENT_WIDTH)) {
      this.text(line, MARGIN, this.y, 10.8, this.bold, COLORS.ink);
      this.y -= 14.5;
    }
    this.y -= 2;
  }

  eyebrow(text: string) {
    this.ensure(18);
    this.text(text.toUpperCase(), MARGIN, this.y, 7.6, this.bold, COLORS.forestSoft);
    this.y -= 13;
  }

  // ---------------------------------------------------------------- text

  paragraph(text: string, opts: { size?: number; color?: RGB; gap?: number; bold?: boolean; italic?: boolean; indent?: number } = {}) {
    const size = opts.size ?? 9.8;
    const font = opts.bold ? this.bold : opts.italic ? this.oblique : this.regular;
    const indent = opts.indent ?? 0;
    const lineHeight = size * 1.45;
    for (const line of wrap(text, font, size, CONTENT_WIDTH - indent)) {
      this.ensure(lineHeight);
      if (line) this.text(line, MARGIN + indent, this.y, size, font, opts.color ?? COLORS.body);
      this.y -= lineHeight;
    }
    this.y -= opts.gap ?? 5;
  }

  small(text: string) {
    this.paragraph(text, { size: 8.2, color: COLORS.muted, gap: 4 });
  }

  spacer(height = 10) {
    this.y -= height;
  }

  kv(label: string, value: string, opts: { strong?: boolean; labelWidth?: number } = {}) {
    const labelWidth = opts.labelWidth ?? 150;
    const font = opts.strong ? this.bold : this.regular;
    const lines = wrap(value || "—", font, 9.8, CONTENT_WIDTH - labelWidth - 6);
    const labelLines = wrap(label, this.regular, 8.6, labelWidth - 10);
    const height = Math.max(lines.length * 13.5, labelLines.length * 11.5) + 7;
    this.ensure(height);
    let ly = this.y;
    for (const line of labelLines) {
      this.text(line, MARGIN, ly, 8.6, this.regular, COLORS.muted);
      ly -= 11.5;
    }
    let vy = this.y;
    for (const line of lines) {
      this.text(line, MARGIN + labelWidth, vy, 9.8, font, COLORS.ink);
      vy -= 13.5;
    }
    this.y -= height;
    this.page.drawLine({
      start: { x: MARGIN, y: this.y + 9 },
      end: { x: A4[0] - MARGIN, y: this.y + 9 },
      thickness: 0.4,
      color: COLORS.hairline,
    });
  }

  bullet(text: string) {
    const size = 9.6;
    const lines = wrap(text, this.regular, size, CONTENT_WIDTH - 16);
    const height = lines.length * 13.5 + 3;
    this.ensure(height);
    this.page.drawCircle({ x: MARGIN + 4, y: this.y + 3.2, size: 1.7, color: COLORS.forestSoft });
    let ly = this.y;
    for (const line of lines) {
      this.text(line, MARGIN + 14, ly, size, this.regular, COLORS.body);
      ly -= 13.5;
    }
    this.y -= height;
  }

  numbered(index: number, text: string, detail?: string) {
    const size = 9.8;
    const lines = wrap(text, this.bold, size, CONTENT_WIDTH - 30);
    const detailLines = detail ? wrap(detail, this.regular, 9, CONTENT_WIDTH - 30) : [];
    const height = lines.length * 13.5 + detailLines.length * 12.5 + 8;
    this.ensure(height);
    this.rounded(MARGIN, this.y + 9.5, 17, 17, 8.5, { fill: COLORS.limeSoft, border: COLORS.forestSoft, borderWidth: 0.6 });
    const label = `${index}`;
    this.text(label, MARGIN + (17 - this.bold.widthOfTextAtSize(label, 8.2)) / 2, this.y - 2.4, 8.2, this.bold, COLORS.forest);
    let ly = this.y;
    for (const line of lines) {
      this.text(line, MARGIN + 28, ly, size, this.bold, COLORS.ink);
      ly -= 13.5;
    }
    for (const line of detailLines) {
      this.text(line, MARGIN + 28, ly, 9, this.regular, COLORS.body);
      ly -= 12.5;
    }
    this.y -= height;
  }

  /** A list of tick boxes (empty for the customer to tick, or pre-ticked). */
  checkboxList(items: Array<{ label: string; checked?: boolean; note?: string }>) {
    for (const item of items) {
      const lines = wrap(item.label, this.regular, 9.6, CONTENT_WIDTH - 20);
      const noteLines = item.note ? wrap(item.note, this.regular, 8.2, CONTENT_WIDTH - 20) : [];
      const height = lines.length * 13 + noteLines.length * 11 + 5;
      this.ensure(height);
      this.checkbox(MARGIN, this.y - 1, Boolean(item.checked));
      let ly = this.y;
      for (const line of lines) {
        this.text(line, MARGIN + 18, ly, 9.6, item.checked ? this.bold : this.regular, COLORS.ink);
        ly -= 13;
      }
      for (const line of noteLines) {
        this.text(line, MARGIN + 18, ly, 8.2, this.regular, COLORS.muted);
        ly -= 11;
      }
      this.y -= height;
    }
    this.y -= 4;
  }

  // ------------------------------------------------------------- blocks

  noteBox(title: string, body: string, tone: Tone = "info") {
    const bg = tone === "danger" ? COLORS.paleRed : tone === "warn" ? COLORS.paleAmber : tone === "success" ? COLORS.paleGreen : COLORS.paleGrey;
    const accent = tone === "danger" ? COLORS.red : tone === "warn" ? COLORS.amber : tone === "success" ? COLORS.green : COLORS.forestSoft;
    const innerWidth = CONTENT_WIDTH - 30;
    const titleLines = wrap(title, this.bold, 9.8, innerWidth);
    const lines = wrap(body, this.regular, 9, innerWidth);
    const height = 16 + titleLines.length * 13 + lines.length * 12.6 + 6;
    this.ensure(height + 10);
    this.rounded(MARGIN, this.y, CONTENT_WIDTH, height, 6, { fill: bg });
    this.page.drawRectangle({ x: MARGIN, y: this.y - height + 6, width: 3, height: height - 12, color: accent });
    let ly = this.y - 17;
    for (const line of titleLines) {
      this.text(line, MARGIN + 16, ly, 9.8, this.bold, COLORS.ink);
      ly -= 13;
    }
    ly -= 1;
    for (const line of lines) {
      if (line) this.text(line, MARGIN + 16, ly, 9, this.regular, COLORS.body);
      ly -= 12.6;
    }
    this.y -= height + 12;
  }

  /** Key dates as a row of cards. */
  keyDates(dates: KeyDate[]) {
    if (dates.length === 0) return;
    const gap = 10;
    const width = (CONTENT_WIDTH - gap * (dates.length - 1)) / dates.length;
    const noteLines = dates.map((d) => (d.note ? wrap(d.note, this.regular, 7.6, width - 20) : []));
    const valueLines = dates.map((d) => wrap(d.value, this.bold, 13, width - 20));
    const height = 30 + Math.max(...valueLines.map((l) => l.length)) * 16 + Math.max(...noteLines.map((l) => l.length)) * 10 + 8;
    this.ensure(height + 10);
    dates.forEach((date, index) => {
      const x = MARGIN + index * (width + gap);
      const highlight = Boolean(date.highlight);
      this.rounded(x, this.y, width, height, 7, {
        fill: highlight ? COLORS.forest : COLORS.paleGrey,
      });
      this.text(date.label.toUpperCase(), x + 10, this.y - 16, 6.8, this.bold, highlight ? COLORS.lime : COLORS.forestSoft);
      let ly = this.y - 34;
      for (const line of valueLines[index]) {
        this.text(line, x + 10, ly, 13, this.bold, highlight ? COLORS.white : COLORS.ink);
        ly -= 16;
      }
      for (const line of noteLines[index]) {
        this.text(line, x + 10, ly + 2, 7.6, this.regular, highlight ? rgb(0.82, 0.9, 0.86) : COLORS.muted);
        ly -= 10;
      }
    });
    this.y -= height + 14;
  }

  /** Readiness score with a bar. */
  scoreBar(score: number, blockers: number, warnings: number) {
    this.ensure(56);
    const tone = blockers > 0 ? COLORS.red : warnings > 0 ? COLORS.amber : COLORS.green;
    this.text(`${score}`, MARGIN, this.y - 18, 30, this.bold, tone);
    const scoreWidth = this.bold.widthOfTextAtSize(`${score}`, 30);
    this.text("/100 readiness", MARGIN + scoreWidth + 4, this.y - 18, 10, this.regular, COLORS.muted);
    const barX = MARGIN + 190;
    const barWidth = CONTENT_WIDTH - 190;
    this.rounded(barX, this.y - 6, barWidth, 8, 4, { fill: COLORS.paleGrey });
    this.rounded(barX, this.y - 6, Math.max(8, (barWidth * score) / 100), 8, 4, { fill: tone });
    this.text(
      `${blockers} blocker${blockers === 1 ? "" : "s"}  ·  ${warnings} warning${warnings === 1 ? "" : "s"}`,
      barX,
      this.y - 28,
      8.6,
      this.bold,
      COLORS.ink,
    );
    this.y -= 48;
  }

  checklist(items: ChecklistItem[]) {
    const labels = { pass: "PASS", warn: "CHECK", fail: "BLOCKER", todo: "TO DO" } as const;
    const pillWidth = 54;
    for (const item of items) {
      const lines = wrap(item.label, this.bold, 9.4, CONTENT_WIDTH - pillWidth - 4);
      const detailLines = item.detail ? wrap(item.detail, this.regular, 8.6, CONTENT_WIDTH - pillWidth - 4) : [];
      const height = lines.length * 12.5 + detailLines.length * 11.6 + 11;
      this.ensure(height);
      this.pill(labels[item.status], MARGIN, this.y - 1, item.status);
      let ly = this.y;
      for (const line of lines) {
        this.text(line, MARGIN + pillWidth, ly, 9.4, this.bold, COLORS.ink);
        ly -= 12.5;
      }
      for (const line of detailLines) {
        this.text(line, MARGIN + pillWidth, ly, 8.6, this.regular, COLORS.body);
        ly -= 11.6;
      }
      this.y -= height;
      this.page.drawLine({
        start: { x: MARGIN + pillWidth, y: this.y + 6 },
        end: { x: A4[0] - MARGIN, y: this.y + 6 },
        thickness: 0.4,
        color: COLORS.hairline,
      });
    }
    this.y -= 4;
  }

  table(headers: string[], rows: string[][], widths?: number[], opts: { rowHeightMin?: number; boldLastRow?: boolean; align?: Array<"left" | "right"> } = {}) {
    const cols = headers.length;
    const colWidths = widths ?? Array(cols).fill(CONTENT_WIDTH / cols);
    const size = 8.6;
    const pad = 5.5;
    const align = opts.align ?? [];
    const measure = (cells: string[], header: boolean) =>
      cells.map((cell, i) => wrap(cell || "", header ? this.bold : this.regular, size, colWidths[i] - 12));
    const rowHeight = (lines: string[][]) => Math.max(opts.rowHeightMin ?? 0, Math.max(1, ...lines.map((l) => l.length)) * 11 + pad * 2);
    const headerLines = measure(headers, true);
    const headerHeight = rowHeight(headerLines);

    const drawRow = (cellLines: string[][], height: number, kind: "header" | "body" | "total", zebra: boolean) => {
      if (kind === "header") {
        this.page.drawRectangle({ x: MARGIN, y: this.y - height, width: CONTENT_WIDTH, height, color: COLORS.forest });
      } else if (zebra) {
        this.page.drawRectangle({ x: MARGIN, y: this.y - height, width: CONTENT_WIDTH, height, color: COLORS.paleGrey });
      }
      let x = MARGIN;
      for (let i = 0; i < cols; i++) {
        let ly = this.y - pad - 7.6;
        for (const line of cellLines[i]) {
          const font = kind === "body" ? this.regular : this.bold;
          const width = font.widthOfTextAtSize(line, size);
          const tx = align[i] === "right" ? x + colWidths[i] - 6 - width : x + 6;
          this.text(line, tx, ly, size, font, kind === "header" ? COLORS.white : COLORS.ink);
          ly -= 11;
        }
        x += colWidths[i];
      }
      this.page.drawLine({
        start: { x: MARGIN, y: this.y - height },
        end: { x: A4[0] - MARGIN, y: this.y - height },
        thickness: kind === "total" ? 1 : 0.4,
        color: kind === "total" ? COLORS.forest : COLORS.line,
      });
      this.y -= height;
    };

    this.ensure(headerHeight + 24);
    drawRow(headerLines, headerHeight, "header", false);
    rows.forEach((row, index) => {
      const lines = measure(row, false);
      const height = rowHeight(lines);
      if (this.y - height < BOTTOM) {
        this.newPage();
        drawRow(headerLines, headerHeight, "header", false);
      }
      const isTotal = Boolean(opts.boldLastRow) && index === rows.length - 1;
      drawRow(lines, height, isTotal ? "total" : "body", !isTotal && index % 2 === 1);
    });
    this.y -= 10;
  }

  /**
   * A form-style answer box mirroring a question on the official form.
   * Empty values render as a blank box for handwriting.
   */
  formField(question: string, label: string, value: string, opts: { note?: string; minLines?: number; emphasis?: boolean } = {}) {
    const labelLines = wrap(`${question}  ${label}`, this.bold, 9, CONTENT_WIDTH);
    const size = opts.emphasis ? 12 : 9.8;
    const font = opts.emphasis ? this.bold : this.regular;
    const valueLines = value ? wrap(value, font, size, CONTENT_WIDTH - 20) : [];
    const lineHeight = size * 1.4;
    const boxHeight = Math.max(opts.minLines ?? 1, valueLines.length) * lineHeight + 14;
    const noteLines = opts.note ? wrap(opts.note, this.oblique, 7.8, CONTENT_WIDTH) : [];
    const total = labelLines.length * 12 + boxHeight + noteLines.length * 10.5 + 14;
    if (total > this.remaining && boxHeight < 400) this.newPage();
    for (const line of labelLines) {
      this.text(line, MARGIN, this.y, 9, this.bold, COLORS.forest);
      this.y -= 12;
    }
    this.y += 4;
    // Long values may run across pages: draw in page-sized slices.
    let remainingLines = valueLines.length ? valueLines : Array(opts.minLines ?? 1).fill("");
    while (remainingLines.length > 0) {
      const fit = Math.max(1, Math.floor((this.y - BOTTOM - 16) / lineHeight));
      const slice = remainingLines.slice(0, fit);
      remainingLines = remainingLines.slice(fit);
      const height = slice.length * lineHeight + 14;
      this.page.drawRectangle({
        x: MARGIN,
        y: this.y - height,
        width: CONTENT_WIDTH,
        height,
        color: COLORS.fieldFill,
        borderColor: COLORS.line,
        borderWidth: 0.8,
      });
      let ly = this.y - 7 - size;
      for (const line of slice) {
        if (line) this.text(line, MARGIN + 10, ly, size, font, COLORS.ink);
        ly -= lineHeight;
      }
      this.y -= height;
      if (remainingLines.length > 0) {
        this.newPage();
        this.text(`${question} (continued)`, MARGIN, this.y, 8.2, this.bold, COLORS.muted);
        this.y -= 8;
      }
    }
    this.y -= 4;
    for (const line of noteLines) {
      this.ensure(11);
      this.text(line, MARGIN, this.y - 6, 7.8, this.oblique, COLORS.muted);
      this.y -= 10.5;
    }
    this.y -= noteLines.length ? 14 : 10;
  }

  /** Signature lines with captions. */
  signatureBlock(fields: string[], opts: { columns?: number } = {}) {
    const columns = opts.columns ?? 2;
    const gap = 22;
    const width = (CONTENT_WIDTH - gap * (columns - 1)) / columns;
    const rows = Math.ceil(fields.length / columns);
    for (let r = 0; r < rows; r++) {
      this.ensure(44);
      for (let c = 0; c < columns; c++) {
        const field = fields[r * columns + c];
        if (!field) continue;
        const x = MARGIN + c * (width + gap);
        this.page.drawLine({ start: { x, y: this.y - 22 }, end: { x: x + width, y: this.y - 22 }, thickness: 0.8, color: COLORS.ink });
        this.text(field, x, this.y - 33, 7.8, this.regular, COLORS.muted);
      }
      this.y -= 44;
    }
    this.y -= 4;
  }

  /** Statutory text set in a quiet, indented block. */
  quote(heading: string, body: string) {
    this.ensure(40);
    this.text(heading.toUpperCase(), MARGIN + 12, this.y, 7.2, this.bold, COLORS.forestSoft);
    this.y -= 13;
    const lines = wrap(body, this.regular, 8.8, CONTENT_WIDTH - 24);
    let start = this.y + 10;
    for (const line of lines) {
      if (this.y - 12 < BOTTOM) {
        this.page.drawRectangle({ x: MARGIN, y: this.y + 6, width: 2, height: start - this.y - 6, color: COLORS.lime });
        this.newPage();
        start = this.y + 10;
      }
      if (line) this.text(line, MARGIN + 12, this.y, 8.8, this.regular, COLORS.ink);
      this.y -= 12;
    }
    this.page.drawRectangle({ x: MARGIN, y: this.y + 6, width: 2, height: start - this.y - 6, color: COLORS.lime });
    this.y -= 10;
  }

  // -------------------------------------------------------------- cover

  cover(meta: CoverMeta) {
    const page = this.page;
    this.coverPages.add(page);
    const H = A4[1];
    const bandHeight = 300;
    page.drawRectangle({ x: 0, y: H - bandHeight, width: A4[0], height: bandHeight, color: COLORS.forest });
    page.drawRectangle({ x: 0, y: H - bandHeight - 5, width: A4[0], height: 5, color: COLORS.lime });

    // Wordmark
    // Brand mark: house with a check (same artwork as the favicon, inverse colours).
    const markScale = 24 / 64;
    this.rounded(MARGIN, H - 44, 24, 24, 15 * markScale, { fill: COLORS.lime });
    page.drawSvgPath("M32 11.5 52.5 28.2V49a4.5 4.5 0 0 1-4.5 4.5H16A4.5 4.5 0 0 1 11.5 49V28.2Z", {
      x: MARGIN,
      y: H - 44,
      scale: markScale,
      color: COLORS.forest,
      borderColor: COLORS.forest,
      borderWidth: 3,
    });
    page.drawSvgPath("M21.5 38.5 28.5 45.5 42.5 31.5", {
      x: MARGIN,
      y: H - 44,
      scale: markScale,
      borderColor: COLORS.lime,
      borderWidth: 6.2,
      borderLineCap: LineCapStyle.Round,
    });
    this.text(this.meta.brand, MARGIN + 32, H - 61, 14, this.bold, COLORS.white);
    const tag = "ENGLAND ONLY";
    this.text(tag, A4[0] - MARGIN - this.bold.widthOfTextAtSize(tag, 7.5), H - 59, 7.5, this.bold, COLORS.lime);

    this.text(meta.eyebrow.toUpperCase(), MARGIN, H - 128, 8.5, this.bold, COLORS.lime);
    let ty = H - 162;
    for (const line of wrap(meta.title, this.bold, 32, CONTENT_WIDTH)) {
      this.text(line, MARGIN, ty, 32, this.bold, COLORS.white);
      ty -= 37;
    }
    ty -= 4;
    for (const line of wrap(meta.subtitle, this.regular, 11.5, CONTENT_WIDTH - 60)) {
      this.text(line, MARGIN, ty, 11.5, this.regular, rgb(0.84, 0.91, 0.87));
      ty -= 16;
    }

    // Details
    this.y = H - bandHeight - 42;
    const labelWidth = 110;
    for (const [label, value] of meta.details) {
      const lines = wrap(value || "—", this.bold, 10, CONTENT_WIDTH - labelWidth);
      this.text(label.toUpperCase(), MARGIN, this.y, 7.2, this.bold, COLORS.muted);
      let vy = this.y;
      for (const line of lines.slice(0, 3)) {
        this.text(line, MARGIN + labelWidth, vy, 10, this.bold, COLORS.ink);
        vy -= 13.5;
      }
      this.y -= Math.max(1, Math.min(3, lines.length)) * 13.5 + 8;
      page.drawLine({ start: { x: MARGIN, y: this.y + 12 }, end: { x: A4[0] - MARGIN, y: this.y + 12 }, thickness: 0.4, color: COLORS.hairline });
    }
    this.y -= 8;
    if (meta.keyDates?.length) this.keyDates(meta.keyDates);

    if (meta.status) {
      this.noteBox(meta.status.label, meta.status.detail, meta.status.tone);
    }

    // Bottom notice
    const note =
      "A document preparation aid, not legal advice. It does not replace the prescribed GOV.UK form: copy the details onto the current official form, check them, then sign and serve it. Possession and rent law can change; re-check GOV.UK before you serve.";
    const lines = wrap(note, this.regular, 8, CONTENT_WIDTH - 24);
    const boxHeight = lines.length * 11 + 26;
    const boxTop = 44 + boxHeight;
    if (this.y > boxTop + 10) {
      this.rounded(MARGIN, boxTop, CONTENT_WIDTH, boxHeight, 6, { fill: COLORS.paleGrey });
      this.text("IMPORTANT", MARGIN + 12, boxTop - 15, 7.2, this.bold, COLORS.red);
      let ny = boxTop - 28;
      for (const line of lines) {
        this.text(line, MARGIN + 12, ny, 8, this.regular, COLORS.body);
        ny -= 11;
      }
    }
    this.newPage();
  }

  // -------------------------------------------------------------- finish

  private drawContents() {
    if (!this.contentsPage) return;
    const page = this.contentsPage;
    let y = TOP;
    page.drawText("Contents", { x: MARGIN, y, size: 21, font: this.bold, color: COLORS.forest });
    page.drawRectangle({ x: MARGIN, y: y - 13, width: 36, height: 3, color: COLORS.lime });
    y -= 44;
    for (const mark of this.marks) {
      if (y < BOTTOM + 20) break;
      const pageNo = `${mark.page + 1}`;
      const indent = mark.level === 1 ? 18 : 0;
      const size = mark.level === 0 ? 11 : 9.4;
      const font = mark.level === 0 ? this.bold : this.regular;
      if (mark.level === 0) y -= 8;
      const title = safeText(mark.title);
      page.drawText(title, { x: MARGIN + indent, y, size, font, color: COLORS.ink });
      const titleEnd = MARGIN + indent + font.widthOfTextAtSize(title, size) + 6;
      const numWidth = font.widthOfTextAtSize(pageNo, size);
      const numX = A4[0] - MARGIN - numWidth;
      for (let dx = titleEnd; dx < numX - 6; dx += 4) {
        page.drawCircle({ x: dx, y: y + 2.5, size: 0.45, color: COLORS.line });
      }
      page.drawText(pageNo, { x: numX, y, size, font, color: COLORS.forest });
      y -= mark.level === 0 ? 20 : 16;
    }
  }

  async finish(): Promise<Uint8Array> {
    this.drawContents();
    // Drop a trailing blank page (e.g. after a cover or forced break).
    const last = this.pages[this.pages.length - 1];
    if (this.pages.length > 1 && last === this.page && this.y >= TOP - 1 && !this.coverPages.has(last) && last !== this.contentsPage) {
      this.doc.removePage(this.pages.length - 1);
      this.pages.pop();
    }
    const total = this.pages.length;
    if (this.meta.watermark) {
      const mark = safeText(this.meta.watermark);
      const size = 54;
      const width = this.bold.widthOfTextAtSize(mark, size);
      const angle = Math.atan2(A4[1], A4[0]);
      for (const page of this.pages) {
        page.drawText(mark, {
          x: A4[0] / 2 - (Math.cos(angle) * width) / 2 + (Math.sin(angle) * size) / 3,
          y: A4[1] / 2 - (Math.sin(angle) * width) / 2 - (Math.cos(angle) * size) / 3,
          size,
          font: this.bold,
          color: COLORS.red,
          opacity: 0.09,
          rotate: degrees((angle * 180) / Math.PI),
        });
      }
    }
    this.pages.forEach((page, index) => {
      if (this.coverPages.has(page)) return;
      // Header
      page.drawText(safeText(this.meta.brand), { x: MARGIN, y: A4[1] - 36, size: 8, font: this.bold, color: COLORS.forest });
      const brandWidth = this.bold.widthOfTextAtSize(safeText(this.meta.brand), 8);
      page.drawText(safeText(`  ·  ${this.meta.packName}`), { x: MARGIN + brandWidth, y: A4[1] - 36, size: 8, font: this.regular, color: COLORS.muted });
      const order = safeText(`Order ${this.meta.orderId}`);
      page.drawText(order, {
        x: A4[0] - MARGIN - this.regular.widthOfTextAtSize(order, 8),
        y: A4[1] - 36,
        size: 8,
        font: this.regular,
        color: COLORS.muted,
      });
      page.drawLine({ start: { x: MARGIN, y: A4[1] - 44 }, end: { x: A4[0] - MARGIN, y: A4[1] - 44 }, thickness: 0.6, color: COLORS.line });
      // Footer
      page.drawLine({ start: { x: MARGIN, y: 44 }, end: { x: A4[0] - MARGIN, y: 44 }, thickness: 0.4, color: COLORS.line });
      const left = safeText(`Prepared ${this.meta.preparedOn}  ·  Rules reviewed ${this.meta.rulesReviewed}  ·  Not legal advice  ·  ${this.meta.site}`);
      page.drawText(left, { x: MARGIN, y: 30, size: 7, font: this.regular, color: COLORS.muted });
      const pageLabel = `Page ${index + 1} of ${total}`;
      page.drawText(pageLabel, {
        x: A4[0] - MARGIN - this.bold.widthOfTextAtSize(pageLabel, 7.4),
        y: 30,
        size: 7.4,
        font: this.bold,
        color: COLORS.ink,
      });
    });
    return this.doc.save();
  }
}

export const PAGE = { width: A4[0], height: A4[1], margin: MARGIN, contentWidth: CONTENT_WIDTH };
