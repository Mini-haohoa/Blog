/**
 * 后台控制器
 */
import prisma from '../prisma.js';
import { success, paginate } from '../utils/response.js';
import { hash } from '../utils/password.js';

export const articleList = async (req, res, next) => {
  try {
    const { status, keyword } = req.query;
    const { page, pageSize, skip, take } = paginate(req.query.page, req.query.pageSize);
    const where = {};
    if (status) where.status = status;
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { summary: { contains: keyword } },
      ];
    }
    const [list, total] = await Promise.all([
      prisma.article.findMany({
        where, orderBy: { updatedAt: 'desc' }, skip, take,
        include: {
          author: { select: { id: true, username: true, nickname: true } },
          category: true,
        },
      }),
      prisma.article.count({ where }),
    ]);
    return success(res, { list, total, page, pageSize });
  } catch (err) { next(err); }
};

export const userList = async (req, res, next) => {
  try {
    const { keyword } = req.query;
    const { page, pageSize, skip, take } = paginate(req.query.page, req.query.pageSize);
    const where = {};
    if (keyword) {
      where.OR = [
        { username: { contains: keyword } },
        { email: { contains: keyword } },
        { nickname: { contains: keyword } },
      ];
    }
    const [list, total] = await Promise.all([
      prisma.user.findMany({
        where, orderBy: { createdAt: 'desc' }, skip, take,
        select: {
          id: true, username: true, email: true, nickname: true,
          avatar: true, role: true, status: true, createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);
    return success(res, { list, total, page, pageSize });
  } catch (err) { next(err); }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, status } = req.body;
    const data = {};
    if (role !== undefined) data.role = role;
    if (status !== undefined) data.status = status;
    const user = await prisma.user.update({
      where: { id: Number(id) },
      data,
      select: { id: true, username: true, role: true, status: true },
    });
    return success(res, user, '已更新');
  } catch (err) { next(err); }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newPassword = '123456' } = req.body;
    const passwordHash = await hash(newPassword);
    await prisma.user.update({
      where: { id: Number(id) },
      data: { passwordHash },
    });
    return success(res, null, `密码已重置为：${newPassword}`);
  } catch (err) { next(err); }
};

export const getConfig = async (req, res, next) => {
  try {
    const config = await prisma.siteConfig.findUnique({ where: { id: 1 } });
    return success(res, config);
  } catch (err) { next(err); }
};

export const updateConfig = async (req, res, next) => {
  try {
    const config = await prisma.siteConfig.upsert({
      where: { id: 1 },
      update: req.body,
      create: { id: 1, ...req.body },
    });
    return success(res, config, '配置已更新');
  } catch (err) { next(err); }
};