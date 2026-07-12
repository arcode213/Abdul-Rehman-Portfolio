import { Request, Response, NextFunction } from 'express';
import { rateLimitCheck } from '../utils/redis';
import { AppError } from '../utils/errors';

export const rateLimiter = (limit: number, windowSeconds: number, bucket: string = 'global') => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Use remote IP address (handling Nginx proxies safely)
      const ip =
        (req.headers['x-forwarded-for'] as string) ||
        req.socket.remoteAddress ||
        '127.0.0.1';

      const cleanIp = ip.split(',')[0].trim();

      const result = await rateLimitCheck(cleanIp, limit, windowSeconds, bucket);

      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', result.remaining);
      res.setHeader('X-RateLimit-Reset', new Date(result.reset).toUTCString());

      if (!result.allowed) {
        return next(
          new AppError(
            `Too many requests. Please try again after ${new Date(result.reset).toLocaleTimeString()}.`,
            429
          )
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
