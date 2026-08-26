/**
 * 限流中间件
 */
import rateLimit from 'express-rate-limit';

// 登录/注册：5 次/分钟/IP
export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { code: 429, message: '请求过于频繁，请稍后再试', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// 评论：10 次/分钟/IP
export const commentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { code: 429, message: '评论过于频繁，请稍后再试', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});

// 通用 API：100 次/分钟/IP
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { code: 429, message: '请求过于频繁', data: null },
  standardHeaders: true,
  legacyHeaders: false,
});