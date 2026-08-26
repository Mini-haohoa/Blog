/**
 * 评论服务
 */
import prisma from '../prisma.js';
import { ApiError, paginate } from '../utils/response.js';

const sanitize = (c) => ({
  id: c.id,
  content: c.content,
  nickname: c.nickname || c.user?.nickname || c.user?.username || '匿名',
  avatar: c.user?.avatar,
  website: c.website,
  status: c.status,
  createdAt: c.createdAt,
  parentId: c.parentId,
  userId: c.userId,
});

/**
 * 创建评论（必须登录后才能调用）
 */
export const create = async (articleId, { content, parentId }, { userId, ip, userAgent }) => {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article) throw new ApiError(404, '文章不存在', 404);
  if (!article.allowComment) throw new ApiError(403, '该文章已关闭评论', 403);

  // 父评论校验
  if (parentId) {
    const parent = await prisma.comment.findUnique({ where: { id: parentId } });
    if (!parent || parent.articleId !== articleId) {
      throw new ApiError(400, '父评论不存在', 400);
    }
    if (parent.parentId) {
      throw new ApiError(400, '仅支持二级回复', 400);
    }
  }

  // 登录用户发的评论无需审核
  const status = 1;

  const comment = await prisma.comment.create({
    data: {
      content,
      status,
      ip,
      userAgent,
      articleId,
      userId,
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, username: true, nickname: true, avatar: true } },
    },
  });

  // 文章 commentCount + 1
  await prisma.article.update({
    where: { id: articleId },
    data: { commentCount: { increment: 1 } },
  });

  return sanitize(comment);
};

/**
 * 文章评论列表（必须登录后才能调用）
 */
export const listByArticle = async (articleId) => {
  const list = await prisma.comment.findMany({
    where: { articleId, status: 1 },
    orderBy: { createdAt: 'asc' },
    include: {
      user: { select: { id: true, username: true, nickname: true, avatar: true } },
    },
  });

  // 构建树形结构（一级评论 + 二级回复）
  const map = new Map();
  const roots = [];
  list.forEach((c) => map.set(c.id, { ...sanitize(c), replies: [] }));
  list.forEach((c) => {
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId).replies.push(map.get(c.id));
    } else {
      roots.push(map.get(c.id));
    }
  });
  return roots;
};

/**
 * 后台评论列表
 */
export const adminList = async (query = {}) => {
  const { page, pageSize, skip, take } = paginate(query.page, query.pageSize);
  const where = {};
  const status = query.status;
  const articleId = query.articleId;
  if (status !== undefined && status !== '') where.status = Number(status);
  if (articleId) where.articleId = Number(articleId);

  const [list, total] = await Promise.all([
    prisma.comment.findMany({
      where, orderBy: { createdAt: 'desc' }, skip, take,
      include: {
        user: { select: { id: true, username: true, nickname: true } },
        article: { select: { id: true, title: true, slug: true } },
      },
    }),
    prisma.comment.count({ where }),
  ]);
  return { list, total, page, pageSize };
};

/**
 * 审核/设为垃圾
 */
export const audit = async (id, status) => {
  const comment = await prisma.comment.update({
    where: { id: Number(id) },
    data: { status },
  });
  return comment;
};

/**
 * 删除评论
 */
export const remove = async (id, userId, isAdmin) => {
  const c = await prisma.comment.findUnique({ where: { id: Number(id) } });
  if (!c) throw new ApiError(404, '评论不存在', 404);
  if (!isAdmin && c.userId !== userId) {
    throw new ApiError(403, '无权删除', 403);
  }
  await prisma.comment.delete({ where: { id: Number(id) } });
  await prisma.article.update({
    where: { id: c.articleId },
    data: { commentCount: { decrement: 1 } },
  });
  return true;
};