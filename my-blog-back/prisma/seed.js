/**
 * Prisma 种子数据
 * 执行：npm run prisma:seed
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { render as renderMd } from '../src/utils/markdown.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始写入种子数据...');

  // 1. 创建默认管理员账号
  const adminPassword = await bcrypt.hash('admin123456', 12);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@blog.local',
      passwordHash: adminPassword,
      nickname: '站长',
      bio: '欢迎来到我的个人博客',
      role: 'admin',
      status: 1,
    },
  });
  console.log(`  ✅ 管理员账号: ${admin.username} / admin123456`);

  // 2. 创建默认分类
  const categories = [
    { name: '建站分享', slug: 'build', description: '博客搭建与技术栈分享', sort: 1 },
    { name: '前端开发', slug: 'frontend', description: 'Vue、React、小程序', sort: 2 },
    { name: '后端开发', slug: 'backend', description: 'Node.js、数据库、API 设计', sort: 3 },
    { name: '随笔', slug: 'essay', description: '学习心得与生活感悟', sort: 4 },
  ];
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`  ✅ 默认分类: ${categories.length} 个`);

  // 3. 创建默认标签
  const tags = ['Vue', 'Node.js', 'TypeScript', 'Prisma', 'SQLite', '踩坑', '教程'];
  for (const name of tags) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
  }
  console.log(`  ✅ 默认标签: ${tags.length} 个`);

  // 4. 创建站点配置（单例）
  await prisma.siteConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: process.env.SITE_NAME || '我的个人博客',
      siteDesc: process.env.SITE_DESC || '一个全栈开发者的个人博客',
      siteKeywords: '个人博客,全栈开发,Vue,Node.js,技术分享',
      email: process.env.SITE_AUTHOR_EMAIL || '2578288723@qq.com',
      github: 'https://github.com/miniseven',
      qq: '2578288723',
      wechat: 'z2578288723',
      commentAudit: true,
    },
  });
  console.log(`  ✅ 站点配置已初始化`);

  // 5. 创建示例文章
  const buildCat = await prisma.category.findUnique({ where: { slug: 'build' } });
  const vueTag = await prisma.tag.findUnique({ where: { slug: 'vue' } });
  const nodeTag = await prisma.tag.findUnique({ where: { slug: 'node.js' } });

  const exampleMd1 = `# 第一篇博客：搭建个人静态博客

欢迎来到我的个人博客！这是第一篇文章。

## 为什么做博客

- 沉淀学习笔记
- 记录踩坑经验
- 长期打磨成知识库

## 技术栈

- 前端：Vue 3 + Vite
- 后端：Node.js + Express + Prisma
- 数据库：SQLite

\`\`\`javascript
console.log('Hello, blog!');
\`\`\`

> 慢慢来，比较快。
`;

  const exampleMd2 = `# 个人博客建站思路与规划

记录博客的搭建初衷与技术规划。

## 阶段目标

1. **MVP**：能写、能看、能评论
2. **进阶**：阅读量、点赞、友链、搜索
3. **体验**：深色模式、SEO、邮件通知
`;

  const a1 = await prisma.article.upsert({
    where: { slug: 'first-post' },
    update: { htmlContent: renderMd(exampleMd1) },
    create: {
      title: '第一篇博客：搭建个人静态博客',
      slug: 'first-post',
      summary: '从零搭建极简静态个人博客，无后台、无登录注册，纯内容展示。',
      content: exampleMd1,
      htmlContent: renderMd(exampleMd1),
      status: 'published',
      publishedAt: new Date(),
      wordCount: 200,
      readingTime: 1,
      authorId: admin.id,
      categoryId: buildCat?.id,
      viewCount: 12,
      likeCount: 2,
    },
  });

  if (vueTag) {
    await prisma.articleTag.create({ data: { articleId: a1.id, tagId: vueTag.id } }).catch(() => {});
  }
  if (nodeTag) {
    await prisma.articleTag.create({ data: { articleId: a1.id, tagId: nodeTag.id } }).catch(() => {});
  }

  await prisma.article.upsert({
    where: { slug: 'blog-roadmap' },
    update: { htmlContent: renderMd(exampleMd2) },
    create: {
      title: '个人博客建站思路与规划',
      slug: 'blog-roadmap',
      summary: '记录个人博客的搭建初衷、技术规划、后续迭代方向。',
      content: exampleMd2,
      htmlContent: renderMd(exampleMd2),
      status: 'published',
      publishedAt: new Date(),
      wordCount: 100,
      readingTime: 1,
      authorId: admin.id,
      categoryId: buildCat?.id,
      viewCount: 8,
      likeCount: 1,
    },
  });

  console.log(`  ✅ 示例文章: 2 篇`);
  console.log('🎉 种子数据写入完成！');
}

main()
  .catch((e) => {
    console.error('❌ 种子写入失败：', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });