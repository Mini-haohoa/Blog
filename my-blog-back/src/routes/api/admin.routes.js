/**
 * 后台管理路由
 */
import { Router } from 'express';
import * as adminController from '../../controllers/admin.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';

const router = Router();

// 文章
router.get('/articles', authRequired, requireRole('admin'), adminController.articleList);

// 用户
router.get('/users', authRequired, requireRole('admin'), adminController.userList);
router.patch('/users/:id', authRequired, requireRole('admin'), adminController.updateUser);
router.post('/users/:id/reset-password', authRequired, requireRole('admin'), adminController.resetPassword);

// 配置
router.get('/config', authRequired, requireRole('admin'), adminController.getConfig);
router.put('/config', authRequired, requireRole('admin'), adminController.updateConfig);

export default router;