import { Request, Response, NextFunction } from 'express';

interface RateLimitData {
  minute: { count: number; resetAt: number };
  hour: { count: number; resetAt: number };
}

const rateLimitStore = new Map<string, RateLimitData>();

export const trackRateLimit = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers['x-user-id'] as string || 'default';
  const now = Date.now();

  let data = rateLimitStore.get(userId);
  
  if (!data) {
    data = {
      minute: { count: 0, resetAt: now + 60000 },
      hour: { count: 0, resetAt: now + 3600000 }
    };
  }

  if (now > data.minute.resetAt) {
    data.minute = { count: 0, resetAt: now + 60000 };
  }
  
  if (now > data.hour.resetAt) {
    data.hour = { count: 0, resetAt: now + 3600000 };
  }

  data.minute.count++;
  data.hour.count++;

  rateLimitStore.set(userId, data);

  (req as any).rateLimitData = data;

  next();
};

export const getRateLimitData = (userId: string): RateLimitData => {
  return rateLimitStore.get(userId) || {
    minute: { count: 0, resetAt: Date.now() + 60000 },
    hour: { count: 0, resetAt: Date.now() + 3600000 }
  };
};
