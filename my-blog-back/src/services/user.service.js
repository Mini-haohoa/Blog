/**
 * 用户服务
 */
import prisma from '../prisma.js';
import { hash, verify as verifyPwd } from '../utils/password.js';
import { ApiError, paginate } from '../utils/response.js';

export const getById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, username: true, nickname: true, avatar: true,
      bio: true, role: true, createdAt: true,
      _count: { select: { articles: { where: { status: 'published' } } } },
    },
  });
  if (!user) throw new ApiError(404, '用户不存在', 404);
  return user;
};

export const updateProfile = async (userId, data) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true, username: true, email: true, nickname: true,
      avatar: true, bio: true, role: true,
    },
  });
  return user;
};

export const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, '用户不存在', 404);

  const ok = await verifyPwd(oldPassword, user.passwordHash);
  if (!ok) throw new ApiError(400, '原密码错误', 400);

  const passwordHash = await hash(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
  return true;
};

export const listByUser = async (userId, { page = 1, pageSize = 10 } = {}) => {
  const { skip, take, page: p, pageSize: ps } = paginate(page, pageSize);
  const [list, total] = await Promise.all([
    prisma.article.findMany({
      where: { authorId: userId, status: 'published' },
      orderBy: { publishedAt: 'desc' },
      skip, take,
      include: { category: true },
    }),
    prisma.article.count({
      where: { authorId: userId, status: 'published' },
    }),
  ]);
  return { list, total, page: p, pageSize: ps };
};