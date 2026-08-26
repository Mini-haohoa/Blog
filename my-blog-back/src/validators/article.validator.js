/**
 * 文章模块校验
 */
import { z } from 'zod';

export const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  summary: z.string().max(500).optional(),
  content: z.string().min(1),
  cover: z.string().url().optional().or(z.literal('')),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  isTop: z.boolean().optional(),
  allowComment: z.boolean().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
});

export const updateArticleSchema = createArticleSchema.partial();

export const listQuerySchema = z.object({
  page: z.string().optional(),
  pageSize: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
  keyword: z.string().optional(),
  sort: z.enum(['latest', 'hot', 'top']).optional(),
});