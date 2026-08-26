/**
 * 友链服务
 */
import prisma from '../prisma.js';
import { ApiError } from '../utils/response.js';

export const listPublic = async () => {
  return prisma.friendLink.findMany({
    where: { status: 1 },
    orderBy: [{ sort: 'asc' }, { id: 'asc' }],
  });
};

export const listAll = async ({ status } = {}) => {
  const where = status !== undefined && status !== '' ? { status: Number(status) } : {};
  return prisma.friendLink.findMany({
    where,
    orderBy: [{ status: 'asc' }, { sort: 'asc' }, { id: 'asc' }],
  });
};

export const apply = async (data) => {
  // 检查是否已存在
  const exist = await prisma.friendLink.findFirst({ where: { url: data.url } });
  if (exist) throw new ApiError(409, '该站点已申请过', 409);
  return prisma.friendLink.create({ data: { ...data, status: 0 } });
};

export const audit = async (id, data) => {
  return prisma.friendLink.update({
    where: { id: Number(id) },
    data,
  });
};

export const remove = async (id) => {
  return prisma.friendLink.delete({ where: { id: Number(id) } });
};