/**
 * 验证码控制器
 */
import * as captchaService from '../services/captcha.service.js';
import { success } from '../utils/response.js';

/**
 * GET /api/v1/captcha/image
 * 生成验证码并返回 SVG
 * 返回 { captchaId, svg }
 */
export const image = async (req, res, next) => {
  try {
    const data = captchaService.generate();
    return success(res, data);
  } catch (err) { next(err); }
};

/**
 * POST /api/v1/captcha/verify
 * 调试/测试用:手动校验一组验证码
 * body: { captchaId, code }
 */
export const verify = async (req, res, next) => {
  try {
    const { captchaId, code } = req.body;
    const ok = captchaService.verify(captchaId, code);
    return success(res, { valid: ok }, ok ? '验证通过' : '验证码错误');
  } catch (err) { next(err); }
};