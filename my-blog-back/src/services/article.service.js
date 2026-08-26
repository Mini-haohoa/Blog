/**
 * 文章服务
 */
import prisma from '../prisma.js';
import { ApiError, paginate } from '../utils/response.js';
import { render as renderMd, countWords, estimateReadingTime } from '../utils/markdown.js';
import { uniqueSlug } from '../utils/slugify.js';

const ARTICLE_INCLUDE = {
  author: { select: { id: true, username: true, nickname: true, avatar: true } },
  category: true,
  tags: { include: { tag: true } },
  _count: { select: { comments: true } },
};

/**
 * 文章列表
 */
export const list = async ({
  page = 1,
  pageSize = 10,
  category,
  tag,
  keyword,
  sort = 'latest',
  status,
  authorId,
}) => {
  const { skip, take, page: p, pageSize: ps } = paginate(page, pageSize);
  const where = {};

  if (status) where.status = status;
  else where.status = 'published';

  if (authorId) where.authorId = authorId;
  if (category) where.category = { slug: category };
  if (tag) where.tags = { some: { tag: { slug: tag } } };
  if (keyword) {
    where.OR = [
      { title: { contains: keyword } },
      { summary: { contains: keyword } },
    ];
  }

  let orderBy = { publishedAt: 'desc' };
  if (sort === 'hot') orderBy = { viewCount: 'desc' };
  if (sort === 'top') orderBy = [{ isTop: 'desc' }, { publishedAt: 'desc' }];

  const [list, total] = await Promise.all([
    prisma.article.findMany({
      where, orderBy, skip, take,
      include: ARTICLE_INCLUDE,
    }),
    prisma.article.count({ where }),
  ]);

  // 格式化 tags
  const items = list.map((a) => ({
    ...a,
    tags: a.tags.map((t) => ({ id: t.tag.id, name: t.tag.name, slug: t.tag.slug })),
  }));

  return { list: items, total, page: p, pageSize: ps };
};

/**
 * 文章详情（支持 id 或 slug）
 */
export const detail = async (idOrSlug, { incrementView = false, userId = null, ip = null } = {}) => {
  const article = await prisma.article.findFirst({
    where: { OR: [{ id: isNaN(Number(idOrSlug)) ? -1 : Number(idOrSlug) }, { slug: idOrSlug }] },
    include: ARTICLE_INCLUDE,
  });
  if (!article) throw new ApiError(404, '文章不存在', 404);

  if (incrementView && article.status === 'published') {
    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });
    article.viewCount += 1;
  }

  article.tags = article.tags.map((t) => ({
    id: t.tag.id, name: t.tag.name, slug: t.tag.slug,
  }));

  // 查询当前用户/匿名是否已点赞
  article.liked = await checkLiked(article.id, { userId, ip });

  return article;
};

/**
 * 创建文章
 */
export const create = async (authorId, data) => {
  const wordCount = countWords(data.content);
  const readingTime = estimateReadingTime(wordCount);
  const htmlContent = renderMd(data.content);

  // 生成唯一 slug
  const slug = await uniqueSlug(data.title || data.slug || 'untitled', async (s) => {
    const exist = await prisma.article.findUnique({ where: { slug: s } });
    return !!exist;
  });

  // 处理 tags
  let tagConnections = [];
  if (data.tagIds && data.tagIds.length > 0) {
    tagConnections = data.tagIds.map((tagId) => ({ tagId: Number(tagId) }));
  }

  const article = await prisma.article.create({
    data: {
      title: data.title,
      slug,
      summary: data.summary || data.content.slice(0, 200),
      content: data.content,
      htmlContent,
      cover: data.cover,
      status: data.status || 'draft',
      isTop: data.isTop || false,
      allowComment: data.allowComment !== false,
      wordCount,
      readingTime,
      publishedAt: data.status === 'published' ? new Date() : null,
      authorId,
      categoryId: data.categoryId || null,
      tags: { create: tagConnections },
    },
    include: ARTICLE_INCLUDE,
  });

  // 冗余字段更新
  if (data.categoryId) {
    await prisma.category.update({
      where: { id: data.categoryId },
      data: { articleCount: { increment: 1 } },
    });
  }
  for (const t of tagConnections) {
    await prisma.tag.update({
      where: { id: t.tagId },
      data: { articleCount: { increment: 1 } },
    });
  }

  return article;
};

/**
 * 更新文章
 */
export const update = async (id, data) => {
  const existing = await prisma.article.findUnique({ where: { id: Number(id) } });
  if (!existing) throw new ApiError(404, '文章不存在', 404);

  const updateData = { ...data };
  if (data.content) {
    updateData.htmlContent = renderMd(data.content);
    updateData.wordCount = countWords(data.content);
    updateData.readingTime = estimateReadingTime(updateData.wordCount);
  }
  if (data.status === 'published' && !existing.publishedAt) {
    updateData.publishedAt = new Date();
  }

  // tags 替换
  if (data.tagIds) {
    await prisma.articleTag.deleteMany({ where: { articleId: Number(id) } });
    if (data.tagIds.length > 0) {
      updateData.tags = {
        create: data.tagIds.map((tagId) => ({ tagId: Number(tagId) })),
      };
    }
    delete updateData.tagIds;
  }

  delete updateData.id;
  return prisma.article.update({
    where: { id: Number(id) },
    data: updateData,
    include: ARTICLE_INCLUDE,
  });
};

/**
 * 删除（软删）
 */
export const remove = async (id) => {
  const article = await prisma.article.findUnique({ where: { id: Number(id) } });
  if (!article) throw new ApiError(404, '文章不存在', 404);
  return prisma.article.update({
    where: { id: Number(id) },
    data: { status: 'archived' },
  });
};

/**
 * 点赞/取消点赞
 */
/**
 * 点赞/取消点赞（切换模式）
 * 返回 { liked, likeCount }
 */
export const toggleLike = async (articleId, { userId, ip }) => {
  const existing = await prisma.like.findFirst({
    where: {
      targetType: 'article',
      targetId: articleId,
      OR: [
        userId ? { userId } : { ip },
      ],
    },
  });

  let liked;
  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
    const updated = await prisma.article.update({
      where: { id: articleId },
      data: { likeCount: { decrement: 1 } },
      select: { likeCount: true },
    });
    liked = false;
    return { liked, likeCount: updated.likeCount };
  }

  await prisma.like.create({
    data: { targetType: 'article', targetId: articleId, userId, ip },
  });
  const updated = await prisma.article.update({
    where: { id: articleId },
    data: { likeCount: { increment: 1 } },
    select: { likeCount: true },
  });
  return { liked: true, likeCount: updated.likeCount };
};

/**
 * 检查当前用户/匿名是否已点赞某文章
 */
export const checkLiked = async (articleId, { userId, ip }) => {
  const existing = await prisma.like.findFirst({
    where: {
      targetType: 'article',
      targetId: articleId,
      OR: [
        userId ? { userId } : { ip },
      ],
    },
    select: { id: true },
  });
  return !!existing;
};

/**
 * 发布（草稿 → 已发布）
 */
export const publish = async (id) => {
  return prisma.article.update({
    where: { id: Number(id) },
    data: { status: 'published', publishedAt: new Date() },
  });
};