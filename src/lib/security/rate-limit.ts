import "server-only";

type Bucket = { count: number; resetAt: number };

// TEMPORARY: counts live in this server's memory, so they reset on restart
// and aren't shared between instances. Move to a shared store (a Supabase
// table or similar) before launch.
const buckets = new Map<string, Bucket>();

/**
 * Records one attempt for `key` and says whether it is still allowed:
 * at most `limit` attempts per `windowMs`.
 */
export function takeAttempt(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 10_000) dropExpired(now); // keep memory bounded

  const bucket = buckets.get(key);

  // First attempt, or the window has passed: start counting again.
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  bucket.count += 1;
  return bucket.count <= limit;
}

/** Says whether `key` could still make an attempt, without recording one. */
export function canAttempt(key: string, limit: number): boolean {
  const bucket = buckets.get(key);
  return !bucket || bucket.resetAt <= Date.now() || bucket.count < limit;
}

function dropExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
