/**
 * 统计路由
 */
import { Router } from 'express';
import * as statsController from '../../controllers/stats.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';

const router = Router();

router.get('/site', authRequired, requireRole('admin'), statsController.site);
router.get('/dashboard', authRequired, requireRole('admin'), statsController.dashboard);
router.post('/visit', statsController.visit);

export default router;