/**
 * 用户模块校验
 */
import { z } from 'zod';

export const updateProfileSchema = z.object({
  nickname: z.string().min(1).max(20).optional(),
  bio: z.string().max(200).optional(),
  avatar: z.string().url().optional().or(z.literal('')),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(6).max(64),
});