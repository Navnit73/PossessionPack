import crypto from "node:crypto";

export function randomHex(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function randomOrderId(): string {
  return `LP-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
}

export function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
