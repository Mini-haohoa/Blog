/**
 * JWT 鉴权中间件
 * - authRequired: 必须登录
 * - authOptional: 可选登录（有则解析，无则通过）
 * - requireRole: 角色校验
 */
import { verify } from '../utils/jwt.js';
import { ApiError } from '../utils/response.js';
import prisma from '../prisma.js';

/**
 * 解析 token，附加 req.user
 */
const parseToken = async (req) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;

  const payload = verify(token);
  if (!payload || !payload.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true, username: true, email: true, nickname: true,
      avatar: true, role: true, status: true,
    },
  });

  if (!user || user.status !== 1) return null;
  return user;
};

export const authRequired = async (req, res, next) => {
  try {
    const user = await parseToken(req);
    if (!user) {
      return next(new ApiError(401, '未登录或登录已过期', 401));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const authOptional = async (req, res, next) => {
  try {
    const user = await parseToken(req);
    if (user) req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, '未登录', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, '无权限', 403));
    }
    next();
  };
};

export { parseToken };