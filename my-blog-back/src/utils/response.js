/**
 * 统一响应格式工具
 */
export class ApiError extends Error {
  constructor(code, message, statusCode = 400, data = null) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.data = data;
  }
}

export const success = (res, data = null, message = 'ok') => {
  return res.json({
    code: 0,
    message,
    data,
  });
};

export const fail = (res, code = 1, message = 'fail', statusCode = 400, data = null) => {
  return res.status(statusCode).json({
    code,
    message,
    data,
  });
};

export const paginate = (page = 1, pageSize = 10) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const ps = Math.min(100, Math.max(1, parseInt(pageSize, 10) || 10));
  return { skip: (p - 1) * ps, take: ps, page: p, pageSize: ps };
};