/**
 * Zod 校验中间件
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const data = schema.parse(req[source]);
      req[source] = data; // 替换为校验后的数据
      next();
    } catch (err) {
      next(err);
    }
  };
};