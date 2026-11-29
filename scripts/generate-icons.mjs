// Regenerates every favicon / app icon from the brand mark.
// Usage: node scripts/generate-icons.mjs
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

const FOREST = "#143d2e";
const LIME = "#c9f27a";
const FOLD = "#9fd04f";

// The document glyph, drawn in a 64x64 box (matches the header logo: folded-corner page + text lines).
const glyph = `
  <path d="M19 9.5h18.5L47 19v33.5a2.5 2.5 0 0 1-2.5 2.5h-25A2.5 2.5 0 0 1 17 52.5v-40.5A2.5 2.5 0 0 1 19.5 9.5z" fill="${LIME}"/>
  <path d="M37.5 9.5V17a2 2 0 0 0 2 2H47z" fill="${FOLD}"/>
  <rect x="23" y="27" width="18" height="5" rx="2.5" fill="${FOREST}"/>
  <rect x="23" y="36" width="18" height="5" rx="2.5" fill="${FOREST}"/>
  <rect x="23" y="45" width="11" height="5" rx="2.5" fill="${FOREST}"/>`;

// Rounded tile — browser tabs / SVG favicon.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <title>PossessionPack</title>
  <rect width="64" height="64" rx="14" fill="${FOREST}"/>${glyph}
</svg>
`;

// Full-bleed square — iOS and Android apply their own corner mask.
const square = (scale) => {
  const t = 32 - 32 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${FOREST}"/>
  <g transform="translate(${t} ${t}) scale(${scale})">${glyph}</g>
</svg>`;
};

const png = (svg, size) => sharp(Buffer.from(svg), { density: 72 * (size / 64) * 4 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

// Minimal ICO writer with embedded PNGs (supported by every modern browser).
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

await writeFile(path.join(out, "favicon.svg"), favicon);
const icoImages = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(favicon, size) })));
await writeFile(path.join(out, "favicon.ico"), ico(icoImages));
await writeFile(path.join(out, "apple-touch-icon.png"), await png(square(0.86), 180));
await writeFile(path.join(out, "icon-192.png"), await png(favicon, 192));
await writeFile(path.join(out, "icon-512.png"), await png(favicon, 512));
// Maskable: glyph kept inside the central 80% safe zone.
await writeFile(path.join(out, "icon-maskable-512.png"), await png(square(0.7), 512));
console.log("Icons written to", out);
