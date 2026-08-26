/**
 * 统一错误处理中间件
 */
import { ApiError } from '../utils/response.js';

export const errorHandler = (err, req, res, next) => {
  // Prisma 已知错误
  if (err.code === 'P2002') {
    return res.status(409).json({
      code: 409,
      message: '数据已存在（唯一约束冲突）',
      data: { target: err.meta?.target },
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({
      code: 404,
      message: '资源不存在',
      data: null,
    });
  }

  // 自定义 ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      data: err.data,
    });
  }

  // Zod 验证错误
  if (err.name === 'ZodError') {
    return res.status(400).json({
      code: 400,
      message: '入参校验失败',
      data: err.errors,
    });
  }

  // Multer 错误
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      code: 400,
      message: '文件过大',
      data: null,
    });
  }

  // 未知错误
  console.error('[error]', err);
  return res.status(500).json({
    code: 500,
    message: process.env.NODE_ENV === 'development' ? err.message : '服务器错误',
    data: null,
  });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: { path: req.path },
  });
};