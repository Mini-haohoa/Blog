/**
 * 友链模块校验
 */
import { z } from 'zod';

export const applySchema = z.object({
  name: z.string().min(1).max(40),
  url: z.string().url(),
  logo: z.string().optional().or(z.literal('')),
  desc: z.string().max(200).optional(),
});

export const auditSchema = z.object({
  status: z.enum([0, 1]),
  sort: z.number().int().default(0),
});