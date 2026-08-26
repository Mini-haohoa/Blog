/**
 * 认证路由
 */
import { Router } from 'express';
import * as authController from '../../controllers/auth.controller.js';
import { validate } from '../../middlewares/validator.js';
import { authLimiter } from '../../middlewares/rateLimit.js';
import { requireCaptcha } from '../../middlewares/captcha.js';
import {
  registerSchema, loginSchema, refreshSchema,
} from '../../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, requireCaptcha, validate(registerSchema), authController.register);
router.post('/login', authLimiter, requireCaptcha, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.post('/logout', authController.logout);

export default router;