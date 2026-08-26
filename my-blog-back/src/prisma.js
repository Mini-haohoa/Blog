/**
 * Prisma Client 单例
 * 避免开发环境下 hot-reload 多次实例化
 */
// 必须在引入 @prisma/client 之前加载 .env,确保 DATABASE_URL 可用
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
// @prisma/client 是 CommonJS 包,ESM 环境下不能使用命名导入
// 用默认导入拿到整个 module.exports,再从中解构 PrismaClient
import prismaPkg from '@prisma/client';
const { PrismaClient } = prismaPkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export default prisma;