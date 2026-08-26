/**
 * 访问日志中间件（PV/UV 统计）
 * - 按天 + 路径聚合
 * - 排除静态资源和管理后台
 */
import prisma from '../prisma.js';

export const visitLog = async (req, res, next) => {
  // 跳过 API/静态/管理后台
  const path = req.path;
  if (
    path.startsWith('/api') ||
    path.startsWith('/uploads') ||
    path.startsWith('/admin') ||
    path === '/sitemap.xml' ||
    path === '/robots.txt'
  ) {
    return next();
  }

  // 异步记录，不阻塞响应
  setImmediate(async () => {
    try {
      const date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      const ip = (req.headers['x-forwarded-for']?.toString().split(',')[0].trim()) || req.ip || req.socket.remoteAddress;

      // 简化：直接 upsert（生产可用 Redis 缓存每日 IP Set）
      await prisma.visitLog.upsert({
        where: { date_path: { date, path } },
        update: { pv: { increment: 1 } },
        create: { date, path, pv: 1, ip },
      });
    } catch (err) {
      // 静默失败
    }
  });

  next();
};