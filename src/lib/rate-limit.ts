interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateLimitRecord>();

export const rateLimitConfig = {
  auth: { limit: 5, windowMs: 60 * 1000 }, // 5 req/min per IP
  uploadUrl: { limit: 10, windowMs: 60 * 1000 }, // 10 req/min per User
  apiMutation: { limit: 60, windowMs: 60 * 1000 }, // 60 req/min per User
  scratchpadSync: { limit: 120, windowMs: 60 * 1000 }, // 120 req/min per User
  cronRollover: { limit: 2, windowMs: 60 * 1000 }, // 2 req/min (Secret Protected)
};

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const windowStart = now - windowMs;

  const record = rateLimitMap.get(key) || { timestamps: [] };

  // Filter timestamps within the active sliding window
  const validTimestamps = record.timestamps.filter((t) => t > windowStart);

  if (validTimestamps.length >= limit) {
    const oldestTimestamp = validTimestamps[0] || now;
    return {
      allowed: false,
      remaining: 0,
      resetTime: oldestTimestamp + windowMs,
    };
  }

  validTimestamps.push(now);
  rateLimitMap.set(key, { timestamps: validTimestamps });

  return {
    allowed: true,
    remaining: limit - validTimestamps.length,
    resetTime: now + windowMs,
  };
}

// Automatic cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of Array.from(rateLimitMap.entries())) {
      const recent = record.timestamps.filter((t) => now - t < 10 * 60 * 1000);
      if (recent.length === 0) {
        rateLimitMap.delete(key);
      } else {
        rateLimitMap.set(key, { timestamps: recent });
      }
    }
  }, 5 * 60 * 1000);
}
