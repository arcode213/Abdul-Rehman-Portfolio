import { Redis } from '@upstash/redis';

// Initialize the Upstash Redis client
// If the environment credentials aren't set, fallback to a safe mock client in development
// to ensure the app boots and runs without throwing connection errors.
let redis: Redis | null = null;

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

if (redisUrl && redisToken) {
  redis = new Redis({
    url: redisUrl,
    token: redisToken,
  });
} else {
  console.warn(
    'WARNING: Upstash Redis environment variables are missing. Cache and rate-limits will operate in-memory (fallback).'
  );
}

// In-memory fallback stores for development
const localCache = new Map<string, { value: any; expiry: number }>();
const localLimit = new Map<string, { count: number; resetTime: number }>();

export const getCache = async (key: string): Promise<any | null> => {
  if (!redis) {
    const item = localCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      localCache.delete(key);
      return null;
    }
    return item.value;
  }

  try {
    const data = await redis.get(key);
    return data;
  } catch (error) {
    console.error(`Upstash Redis GET Cache Error:`, error);
    return null;
  }
};

export const setCache = async (key: string, value: any, ttlSeconds: number = 3600): Promise<void> => {
  if (!redis) {
    localCache.set(key, {
      value,
      expiry: Date.now() + ttlSeconds * 1000,
    });
    return;
  }

  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (error) {
    console.error(`Upstash Redis SET Cache Error:`, error);
  }
};

// Map a backend cache-key prefix to the frontend ISR cache tag it should bust.
// Media is admin-only and has no public page, so it is intentionally absent.
const REVALIDATE_TAG_MAP: Record<string, string> = {
  projects: 'projects',
  categories: 'categories',
  blogs: 'blogs',
  skills: 'skills',
  testimonials: 'testimonials',
  experiences: 'experiences',
  settings: 'settings',
};

/**
 * Fire-and-forget on-demand revalidation of the Next.js public site. Called
 * whenever the backend clears its own Redis cache so CMS edits appear on the
 * live site immediately instead of waiting for time-based ISR to expire.
 * Best-effort: any failure is logged and swallowed so writes never break.
 */
const triggerRevalidate = (keyPattern: string): void => {
  const frontendUrl = process.env.FRONTEND_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!frontendUrl || !secret) return; // Not configured — skip silently.

  const prefix = keyPattern.split(':')[0];
  const tag = REVALIDATE_TAG_MAP[prefix];
  if (!tag) return;

  // Do not await — revalidation must not block or fail the admin write.
  void fetch(`${frontendUrl.replace(/\/$/, '')}/api/revalidate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': secret },
    body: JSON.stringify({ tags: [tag] }),
  })
    .then((res) => {
      if (!res.ok) console.warn(`Frontend revalidate returned ${res.status} for tag "${tag}"`);
    })
    .catch((err) => console.warn(`Frontend revalidate failed for tag "${tag}":`, err?.message || err));
};

export const invalidateCache = async (keyPattern: string): Promise<void> => {
  // Bust the corresponding Next.js ISR cache tag (best-effort, non-blocking).
  triggerRevalidate(keyPattern);

  if (!redis) {
    // Basic in-memory scan replacement for wildcard patterns
    const regex = new RegExp(`^${keyPattern.replace('*', '.*')}`);
    for (const key of localCache.keys()) {
      if (regex.test(key)) {
        localCache.delete(key);
      }
    }
    return;
  }

  try {
    if (keyPattern.endsWith('*')) {
      // Clean dynamic groups
      const cleanPrefix = keyPattern.replace('*', '');
      let cursor = 0;
      do {
        const [nextCursor, keys] = await redis.scan(cursor, { match: `${cleanPrefix}*`, count: 100 });
        cursor = Number(nextCursor);
        if (keys && keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== 0);
    } else {
      await redis.del(keyPattern);
    }
  } catch (error) {
    console.error(`Upstash Redis INVALIDATE Cache Error:`, error);
  }
};

export const rateLimitCheck = async (
  ip: string,
  limit: number,
  windowSeconds: number,
  bucket: string = 'global'
): Promise<{ allowed: boolean; remaining: number; reset: number }> => {
  // Bucket-scoped key so different routes (e.g. contact 5/hr vs ai-chat 10/min)
  // never share a counter/window for the same IP.
  const key = `ratelimit:${bucket}:${ip}`;
  const now = Date.now();

  if (!redis) {
    const record = localLimit.get(key);
    if (!record || now > record.resetTime) {
      const resetTime = now + windowSeconds * 1000;
      localLimit.set(key, { count: 1, resetTime });
      return { allowed: true, remaining: limit - 1, reset: resetTime };
    }

    if (record.count >= limit) {
      return { allowed: false, remaining: 0, reset: record.resetTime };
    }

    record.count += 1;
    localLimit.set(key, record);
    return { allowed: true, remaining: limit - record.count, reset: record.resetTime };
  }

  try {
    const p = redis.pipeline();
    p.incr(key);
    p.ttl(key);
    const [count, ttl] = (await p.exec()) as [number, number];

    let currentTtl = ttl;
    if (count === 1 || ttl === -1) {
      await redis.expire(key, windowSeconds);
      currentTtl = windowSeconds;
    }

    const remaining = Math.max(0, limit - count);
    const reset = now + currentTtl * 1000;

    return {
      allowed: count <= limit,
      remaining,
      reset,
    };
  } catch (error) {
    console.error(`Upstash Redis Rate Limit Error:`, error);
    // Graceful bypass in case of network failures on Upstash Free Tier
    return { allowed: true, remaining: 1, reset: now + windowSeconds * 1000 };
  }
};
