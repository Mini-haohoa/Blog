/**
 * JWT 工具
 */
import jwt from 'jsonwebtoken';
import config from '../config/index.js';

/**
 * 签发访问令牌
 */
export const signAccess = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiresIn,
  });
};

/**
 * 签发刷新令牌
 */
export const signRefresh = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
};

/**
 * 验证 token
 */
export const verify = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (err) {
    return null;
  }
};