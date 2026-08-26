/**
 * 文章路由
 */
import { Router } from 'express';
import * as articleController from '../../controllers/article.controller.js';
import * as commentController from '../../controllers/comment.controller.js';
import { authRequired, authOptional, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import { commentLimiter } from '../../middlewares/rateLimit.js';
import { createArticleSchema, updateArticleSchema, listQuerySchema } from '../../validators/article.validator.js';
import { createCommentSchema } from '../../validators/comment.validator.js';

const router = Router();

// 列表
router.get('/', validate(listQuerySchema, 'query'), articleController.list);
router.get('/hot', articleController.hot);
router.get('/recent', articleController.recent);

// 详情
router.get('/:idOrSlug', authOptional, articleController.detail);

// 点赞
router.post('/:id/like', authOptional, articleController.toggleLike);
router.delete('/:id/like', authOptional, articleController.toggleLike);

// 评论（必须登录）
router.get('/:articleId/comments', commentController.listByArticle);
router.post('/:articleId/comments', authRequired, commentLimiter, validate(createCommentSchema), commentController.create);

// 管理
router.post('/', authRequired, requireRole('admin'), validate(createArticleSchema), articleController.create);
router.patch('/:id', authRequired, requireRole('admin'), validate(updateArticleSchema), articleController.update);
router.delete('/:id', authRequired, requireRole('admin'), articleController.remove);
router.post('/:id/publish', authRequired, requireRole('admin'), articleController.publish);

export default router;