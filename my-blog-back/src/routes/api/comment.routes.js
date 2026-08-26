/**
 * 评论路由（后台管理）
 */
import { Router } from 'express';
import * as commentController from '../../controllers/comment.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import { auditCommentSchema } from '../../validators/comment.validator.js';

const router = Router();

router.get('/', authRequired, requireRole('admin'), commentController.adminList);
router.patch('/:id', authRequired, requireRole('admin'), validate(auditCommentSchema), commentController.audit);
router.delete('/:id', authRequired, commentController.remove);

export default router;