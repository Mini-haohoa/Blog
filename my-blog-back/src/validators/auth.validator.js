/**
 * 认证模块校验
 */
import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/, '用户名仅支持字母数字下划线'),
  email: z.string().email(),
  password: z.string().min(6).max(64),
  nickname: z.string().min(1).max(20).optional(),
});

export const loginSchema = z.object({
  // 用户名或邮箱二选一
  username: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(1),
}).refine((d) => d.username || d.email, {
  message: '用户名或邮箱必填',
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotSchema = z.object({
  email: z.string().email(),
});

export const resetSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(6).max(64),
});