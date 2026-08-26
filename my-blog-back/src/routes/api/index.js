/**
 * API 路由聚合
 */
import { Router } from 'express';

import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import articleRoutes from './article.routes.js';
import categoryRoutes from './category.routes.js';
import tagRoutes from './tag.routes.js';
import commentRoutes from './comment.routes.js';
import friendlinkRoutes from './friendlink.routes.js';
import uploadRoutes from './upload.routes.js';
import statsRoutes from './stats.routes.js';
import adminRoutes from './admin.routes.js';
import captchaRoutes from './captcha.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/articles', articleRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/comments', commentRoutes);
router.use('/friend-links', friendlinkRoutes);
router.use('/upload', uploadRoutes);
router.use('/stats', statsRoutes);
router.use('/admin', adminRoutes);
router.use('/captcha', captchaRoutes);

export default router;