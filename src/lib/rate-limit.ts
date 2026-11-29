type Bucket = { count: number; resetAt: number };

const globalBuckets = globalThis as typeof globalThis & { __ppRate?: Map<string, Bucket> };
function buckets(): Map<string, Bucket> {
  if (!globalBuckets.__ppRate) globalBuckets.__ppRate = new Map();
  return globalBuckets.__ppRate;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const map = buckets();
  if (map.size > 5000) {
    for (const [bucketKey, bucket] of map) {
      if (bucket.resetAt <= now) map.delete(bucketKey);
    }
  }
  const current = map.get(key);
  if (!current || current.resetAt <= now) {
    const resetAt = now + windowMs;
    map.set(key, { count: 1, resetAt });
    return { ok: true, remaining: limit - 1, resetAt };
  }
  if (current.count >= limit) {
    return { ok: false, remaining: 0, resetAt: current.resetAt };
  }
  current.count += 1;
  return { ok: true, remaining: limit - current.count, resetAt: current.resetAt };
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}
