/**
 * 分类路由
 */
import { Router } from 'express';
import * as categoryController from '../../controllers/category.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import { categorySchema } from '../../validators/category.validator.js';

const router = Router();

router.get('/', categoryController.list);
router.get('/:slug', categoryController.detail);
router.get('/:slug/articles', categoryController.articles);

router.post('/', authRequired, requireRole('admin'), validate(categorySchema), categoryController.create);
router.patch('/:id', authRequired, requireRole('admin'), validate(categorySchema.partial()), categoryController.update);
router.delete('/:id', authRequired, requireRole('admin'), categoryController.remove);

export default router;