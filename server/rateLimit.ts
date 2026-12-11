import type { NextFunction, Request, Response } from 'express';

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip || 'unknown';

    if (buckets.size > 5000) {
      for (const [ip, bucket] of buckets.entries()) {
        if (bucket.resetAt <= now) {
          buckets.delete(ip);
        }
      }
    }

    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (current.count >= options.maxRequests) {
      res.status(429).json({
        error: 'Слишком много запросов. Пожалуйста, повторите попытку чуть позже.',
      });
      return;
    }

    current.count += 1;
    next();
  };
}
