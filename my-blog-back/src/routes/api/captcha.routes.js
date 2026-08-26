/**
 * 验证码路由
 * GET  /captcha/image  - 获取验证码
 * POST /captcha/verify - 校验验证码(测试用)
 */
import { Router } from 'express';
import * as captchaController from '../../controllers/captcha.controller.js';
import { apiLimiter } from '../../middlewares/rateLimit.js';

const router = Router();

router.get('/image', apiLimiter, captchaController.image);
router.post('/verify', apiLimiter, captchaController.verify);

export default router;