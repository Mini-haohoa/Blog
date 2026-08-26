/**
 * 公开路由：RSS / sitemap / robots.txt
 * 这些不带 /api/v1 前缀
 */
import { Router } from 'express';
import prisma from '../prisma.js';
import config from '../config/index.js';
import { buildSitemap } from '../utils/sitemap.js';

const router = Router();

/**
 * Sitemap
 */
router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const [articles, categories, tags] = await Promise.all([
      prisma.article.findMany({
        where: { status: 'published' },
        select: { id: true, slug: true, updatedAt: true },
      }),
      prisma.category.findMany({ select: { slug: true } }),
      prisma.tag.findMany({ select: { slug: true } }),
    ]);
    const xml = await buildSitemap(SITE_URL, articles, categories, tags);
    res.type('application/xml').send(xml);
  } catch (err) { next(err); }
});

/**
 * robots.txt
 */
router.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.SITE_URL || 'http://localhost:4000';
  res.type('text/plain').send(`User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`);
});

/**
 * 健康检查
 */
router.get('/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { uptime: process.uptime(), env: config.env } });
});

export default router;