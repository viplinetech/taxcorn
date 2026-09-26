/**
 * In-memory sliding-window rate limiter. Deliberately simple: keyed by a string
 * (IP, email, or both combined) with a max attempt count per window.
 *
 * Limitation, stated plainly: this state lives in one Node process's memory. It works
 * correctly for a single-instance deployment (e.g. one Node process on a Contabo VPS,
 * which is what this app is heading toward). It does NOT share state across multiple
 * server instances or serverless invocations - if this ever runs behind a
 * load-balanced multi-instance setup, replace the Map below with Redis (Upstash's
 * rate-limit package is a drop-in for that) or attackers can spread requests across
 * instances to bypass it.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

// Sweep expired buckets periodically so this Map doesn't grow unbounded.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

export function checkRateLimit(
  key: string,
  { max, windowMs }: { max: number; windowMs: number }
): { allowed: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, retryAfterMs: 0 };
  }

  if (existing.count >= max) {
    return { allowed: false, remaining: 0, retryAfterMs: existing.resetAt - now };
  }

  existing.count += 1;
  return { allowed: true, remaining: max - existing.count, retryAfterMs: 0 };
}
