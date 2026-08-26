/**
 * 分类/标签 校验
 */
import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(1).max(40),
  slug: z.string().min(1).max(60).optional(),
  description: z.string().max(200).optional(),
  sort: z.number().int().default(0),
});

export const tagSchema = z.object({
  name: z.string().min(1).max(40),
  slug: z.string().min(1).max(60).optional(),
});