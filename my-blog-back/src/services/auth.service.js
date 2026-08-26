/**
 * 认证服务
 */
import prisma from '../prisma.js';
import { hash, verify as verifyPwd } from '../utils/password.js';
import { signAccess, signRefresh, verify as verifyJwt } from '../utils/jwt.js';
import { ApiError } from '../utils/response.js';

const sanitizeUser = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  nickname: user.nickname,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
});

const generateTokens = (user) => ({
  accessToken: signAccess({ userId: user.id, role: user.role }),
  refreshToken: signRefresh({ userId: user.id, type: 'refresh' }),
});

/**
 * 注册
 */
export const register = async ({ username, email, password, nickname }) => {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    throw new ApiError(409, '用户名或邮箱已被使用', 409);
  }

  const passwordHash = await hash(password);
  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
      nickname: nickname || username,
      role: 'user',
    },
  });
  return sanitizeUser(user);
};

/**
 * 登录
 */
export const login = async ({ username, email, password }) => {
  // 同时支持用户名和邮箱登录
  const account = (username || email || '').trim();
  if (!account) {
    throw new ApiError(400, '请输入用户名或邮箱', 400);
  }
  const isEmail = account.includes('@');
  const user = await prisma.user.findFirst({
    where: isEmail ? { email: account } : { username: account },
  });
  if (!user) {
    throw new ApiError(401, '用户名或密码错误', 401);
  }
  if (user.status !== 1) {
    throw new ApiError(403, '账号已被禁用', 403);
  }

  const ok = await verifyPwd(password, user.passwordHash);
  if (!ok) {
    throw new ApiError(401, '用户名或密码错误', 401);
  }

  return { user: sanitizeUser(user), ...generateTokens(user) };
};

/**
 * 刷新令牌
 */
export const refresh = async (refreshToken) => {
  const payload = verifyJwt(refreshToken);
  if (!payload || payload.type !== 'refresh') {
    throw new ApiError(401, 'refresh token 无效', 401);
  }
  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || user.status !== 1) {
    throw new ApiError(401, '用户不存在或已禁用', 401);
  }
  return {
    accessToken: signAccess({ userId: user.id, role: user.role }),
  };
};

export { sanitizeUser, generateTokens };