/**
 * 分类服务
 */
import prisma from '../prisma.js';
import { ApiError } from '../utils/response.js';
import { uniqueSlug } from '../utils/slugify.js';

export const list = async () => {
  return prisma.category.findMany({
    orderBy: [{ sort: 'asc' }, { id: 'asc' }],
  });
};

export const getBySlug = async (slug) => {
  const cat = await prisma.category.findUnique({ where: { slug } });
  if (!cat) throw new ApiError(404, '分类不存在', 404);
  return cat;
};

export const create = async (data) => {
  const slug = await uniqueSlug(data.slug || data.name, async (s) => {
    const exist = await prisma.category.findUnique({ where: { slug: s } });
    return !!exist;
  });
  return prisma.category.create({ data: { ...data, slug } });
};

export const update = async (id, data) => {
  return prisma.category.update({ where: { id: Number(id) }, data });
};

export const remove = async (id) => {
  // 把关联文章置空
  await prisma.article.updateMany({
    where: { categoryId: Number(id) },
    data: { categoryId: null },
  });
  return prisma.category.delete({ where: { id: Number(id) } });
};