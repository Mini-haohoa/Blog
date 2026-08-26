/**
 * RSS / Atom Feed 生成
 */
import { Feed } from 'feed';

/**
 * 创建 feed 实例
 */
export const buildFeed = (site, articles) => {
  const feed = new Feed({
    title: site.siteName || '个人博客',
    description: site.siteDesc || '',
    id: site.siteUrl || 'http://localhost:4000',
    link: site.siteUrl || 'http://localhost:4000',
    language: 'zh-CN',
    image: site.ogImage,
    favicon: site.favicon,
    copyright: `© ${new Date().getFullYear()} ${site.siteName}`,
    updated: new Date(),
    feedLinks: {
      rss: `${site.siteUrl}/rss.xml`,
      atom: `${site.siteUrl}/atom.xml`,
    },
  });

  for (const article of articles) {
    feed.addItem({
      title: article.title,
      id: `${site.siteUrl}/p/${article.slug || article.id}`,
      link: `${site.siteUrl}/p/${article.slug || article.id}`,
      description: article.summary || '',
      content: article.htmlContent || '',
      author: [
        {
          name: article.author?.nickname || article.author?.username || '匿名',
          email: article.author?.email,
        },
      ],
      date: article.publishedAt || article.createdAt,
      image: article.cover,
    });
  }

  return feed;
};