/**
 * 标签服务
 */
import prisma from '../prisma.js';
import { ApiError } from '../utils/response.js';
import { uniqueSlug } from '../utils/slugify.js';

export const list = async () => {
  return prisma.tag.findMany({
    orderBy: [{ articleCount: 'desc' }, { id: 'asc' }],
  });
};

export const getBySlug = async (slug) => {
  const tag = await prisma.tag.findUnique({ where: { slug } });
  if (!tag) throw new ApiError(404, '标签不存在', 404);
  return tag;
};

export const create = async (data) => {
  const slug = await uniqueSlug(data.slug || data.name, async (s) => {
    const exist = await prisma.tag.findUnique({ where: { slug: s } });
    return !!exist;
  });
  return prisma.tag.create({ data: { ...data, slug } });
};

export const update = async (id, data) => {
  return prisma.tag.update({ where: { id: Number(id) }, data });
};

export const remove = async (id) => {
  return prisma.tag.delete({ where: { id: Number(id) } });
};