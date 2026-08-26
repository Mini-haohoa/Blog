/**
 * 密码加密工具
 */
import bcrypt from 'bcryptjs';

const COST = 12;

/**
 * 加密
 */
export const hash = async (plain) => {
  return bcrypt.hash(plain, COST);
};

/**
 * 验证
 */
export const verify = async (plain, hashed) => {
  return bcrypt.compare(plain, hashed);
};