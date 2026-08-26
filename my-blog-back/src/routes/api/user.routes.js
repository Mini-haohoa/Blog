/**
 * 用户路由
 */
import { Router } from 'express';
import * as userController from '../../controllers/user.controller.js';
import { authRequired } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import {
  updateProfileSchema, changePasswordSchema,
} from '../../validators/user.validator.js';

const router = Router();

// 当前用户
router.get('/me', authRequired, userController.getMe);
router.patch('/me', authRequired, validate(updateProfileSchema), userController.updateMe);
router.patch('/me/password', authRequired, validate(changePasswordSchema), userController.changePassword);

// 公开
router.get('/:id', userController.getById);
router.get('/:id/articles', userController.listByUser);

export default router;