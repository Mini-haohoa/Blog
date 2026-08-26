/**
 * 统计服务
 */
import prisma from '../prisma.js';

/**
 * 站点统计（公开）
 */
export const siteStats = async () => {
  const [articleCount, categoryCount, tagCount, commentCount, userCount, config] = await Promise.all([
    prisma.article.count({ where: { status: 'published' } }),
    prisma.category.count(),
    prisma.tag.count(),
    prisma.comment.count({ where: { status: 1 } }),
    prisma.user.count(),
    prisma.siteConfig.findUnique({ where: { id: 1 } }).catch(() => null),
  ]);

  // 运行天数
  const firstArticle = await prisma.article.findFirst({
    where: { status: 'published' },
    orderBy: { publishedAt: 'asc' },
  });
  const start = firstArticle?.publishedAt || new Date('2026-06-30');
  const days = Math.max(1, Math.floor((Date.now() - new Date(start).getTime()) / 86400000));

  // 总 PV（最近 30 天）
  const pvRows = await prisma.visitLog.aggregate({
    _sum: { pv: true },
    where: { date: { gte: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10) } },
  });

  return {
    articleCount,
    categoryCount,
    tagCount,
    commentCount,
    userCount,
    runningDays: days,
    totalPv30d: pvRows._sum.pv || 0,
    siteName: config?.siteName || '我的个人博客',
    siteDescription: config?.description || '',
    icp: config?.icp || '',
  };
};

/**
 * 后台 dashboard 数据
 */
export const dashboard = async () => {
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [todayPv, pendingComments, recentComments, trend] = await Promise.all([
    prisma.visitLog.aggregate({
      _sum: { pv: true },
      where: { date: today },
    }),
    prisma.comment.count({ where: { status: 0 } }),
    prisma.comment.findMany({
      take: 5, orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { username: true, nickname: true } },
        article: { select: { id: true, title: true, slug: true } },
      },
    }),
    prisma.visitLog.groupBy({
      by: ['date'],
      where: { date: { gte: weekAgo } },
      _sum: { pv: true },
      orderBy: { date: 'asc' },
    }),
  ]);

  return {
    todayPv: todayPv._sum.pv || 0,
    pendingComments,
    recentComments,
    trend: trend.map((t) => ({ date: t.date, pv: t._sum.pv || 0 })),
  };
};

/**
 * 上报访问（备用：visitLog 中间件已经记录）
 */
export const recordVisit = async ({ path, ip }) => {
  const date = new Date().toISOString().slice(0, 10);
  await prisma.visitLog.upsert({
    where: { date_path: { date, path } },
    update: { pv: { increment: 1 } },
    create: { date, path, pv: 1, ip },
  });
  return true;
};