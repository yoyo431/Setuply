import type { NextFunction, Request, Response } from 'express'

interface RateBucket {
  count: number
  resetAt: number
}

/**
 * محدد معدل طلبات خفيف بالذاكرة لحماية إنشاء الطلبات وتتبعها
 */
export function createRateLimiter(options: { windowMs: number; max: number; message?: string }) {
  const buckets = new Map<string, RateBucket>()

  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.baseUrl}${req.path}`
    const now = Date.now()
    const existing = buckets.get(key)

    if (!existing || now > existing.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs })
      return next()
    }

    if (existing.count >= options.max) {
      const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      res.setHeader('Retry-After', String(retryAfter))
      return res.status(429).json({
        error: options.message || 'تم تجاوز الحد المسموح للطلبات. حاول مرة أخرى بعد قليل.',
      })
    }

    existing.count += 1
    return next()
  }
}
