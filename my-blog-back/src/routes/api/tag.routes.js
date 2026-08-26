/**
 * 标签路由
 */
import { Router } from 'express';
import * as tagController from '../../controllers/tag.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import { tagSchema } from '../../validators/category.validator.js';

const router = Router();

router.get('/', tagController.list);
router.get('/:slug', tagController.detail);
router.get('/:slug/articles', tagController.articles);

router.post('/', authRequired, requireRole('admin'), validate(tagSchema), tagController.create);
router.patch('/:id', authRequired, requireRole('admin'), validate(tagSchema.partial()), tagController.update);
router.delete('/:id', authRequired, requireRole('admin'), tagController.remove);

export default router;