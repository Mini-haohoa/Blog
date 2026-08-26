/**
 * Sitemap 生成
 */
import { SitemapStream, streamToPromise } from 'sitemap';

export const buildSitemap = async (baseUrl, articles, categories, tags) => {
  const stream = new SitemapStream({ hostname: baseUrl });

  // 首页
  stream.write({ url: '/', changefreq: 'daily', priority: 1.0 });
  stream.write({ url: '/about', changefreq: 'monthly', priority: 0.6 });
  stream.write({ url: '/archive', changefreq: 'weekly', priority: 0.7 });
  stream.write({ url: '/friends', changefreq: 'weekly', priority: 0.5 });

  // 文章
  for (const a of articles) {
    stream.write({
      url: `/p/${a.slug || a.id}`,
      lastmod: a.updatedAt,
      changefreq: 'weekly',
      priority: 0.8,
    });
  }

  // 分类
  for (const c of categories) {
    stream.write({ url: `/c/${c.slug}`, changefreq: 'weekly', priority: 0.6 });
  }

  // 标签
  for (const t of tags) {
    stream.write({ url: `/t/${t.slug}`, changefreq: 'weekly', priority: 0.5 });
  }

  stream.end();
  return streamToPromise(stream).then((data) => data.toString());
};