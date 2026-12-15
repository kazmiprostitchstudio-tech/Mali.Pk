import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SecurityMiddleware implements NestMiddleware<Request> {
  use(req: Request, res: Response, next: NextFunction) {
    // Security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' https://www.google.com; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "connect-src 'self';"
    );

    // Rate limit per IP
    const ip = req.ip || req.socket.remoteAddress;
    const now = Date.now();
    const window = 60 * 1000; // 1 minute
    const limit = 100; // 100 requests per minute

    // Store rate limit info (simple in-memory, use Redis in production)
    if (!req.app.rateLimits) {
      req.app.rateLimits = new Map();
    }
    const ipLimits = req.app.rateLimits.get(ip) || { count: 0, reset: now + 60000 };
    if (now - ipLimits.reset > 60000) {
      ipLimits.count = 0;
      ipLimits.reset = now + 60000;
    }
    ipLimits.count++;
    req.app.rateLimits.set(ip, ipLimits);

    if (ipLimits.count > limit) {
      return res.status(429).json({
        error: 'Too many requests, please try again later.',
        retryAfter: Math.ceil((ipLimits.reset - now) / 1000),
      });
    }

    next();
  }
}
