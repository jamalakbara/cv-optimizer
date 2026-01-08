import { Redis } from "@upstash/redis";

// Initialize Redis client
// Set up at https://upstash.com (free tier available)
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
});

// Cache helper with TTL (default 24 hours)
export async function getFromCache<T>(key: string): Promise<T | null> {
  try {
    if (!process.env.UPSTASH_REDIS_REST_URL) return null;
    return await redis.get<T>(key);
  } catch (error) {
    console.error("Redis get error:", error);
    return null;
  }
}

export async function setToCache<T>(
  key: string,
  value: T,
  ttlSeconds: number = 86400 // 24 hours
): Promise<void> {
  try {
    if (!process.env.UPSTASH_REDIS_REST_URL) return;
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (error) {
    console.error("Redis set error:", error);
  }
}

// Create a hash key from CV + JD text
export function createAuditCacheKey(resumeText: string, jobDescription: string): string {
  const combined = `${resumeText.slice(0, 1000)}|${jobDescription.slice(0, 1000)}`;
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `audit:${Math.abs(hash).toString(36)}`;
}
