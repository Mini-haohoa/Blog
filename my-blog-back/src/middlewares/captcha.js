/**
 * 校验图形验证码中间件
 * 读取 req.body.captchaId 和 req.body.code
 * 校验通过则继续,失败返回 400
 */
import * as captchaService from '../services/captcha.service.js';
import { ApiError } from '../utils/response.js';

export const requireCaptcha = (req, res, next) => {
  const { captchaId, code } = req.body || {};
  if (!captchaId || !code) {
    return next(new ApiError(400, '请输入图形验证码', 400));
  }
  const ok = captchaService.verify(captchaId, code);
  if (!ok) {
    return next(new ApiError(400, '图形验证码错误或已过期', 400));
  }
  next();
};