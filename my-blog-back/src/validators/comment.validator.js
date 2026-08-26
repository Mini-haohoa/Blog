/**
 * 评论模块校验
 */
import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
  nickname: z.string().min(1).max(20).optional(),
  email: z.string().email().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
  parentId: z.number().int().positive().nullable().optional(),
});

export const auditCommentSchema = z.object({
  status: z.enum([1, 0, -1]),
});