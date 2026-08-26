/**
 * 友链路由
 */
import { Router } from 'express';
import * as friendlinkController from '../../controllers/friendlink.controller.js';
import { authRequired, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validator.js';
import { applySchema, auditSchema } from '../../validators/friendlink.validator.js';
import { apiLimiter } from '../../middlewares/rateLimit.js';

const router = Router();

router.get('/', friendlinkController.listPublic);
router.get('/admin', authRequired, requireRole('admin'), friendlinkController.listAll);
router.post('/apply', apiLimiter, validate(applySchema), friendlinkController.apply);

router.patch('/:id', authRequired, requireRole('admin'), validate(auditSchema), friendlinkController.audit);
router.delete('/:id', authRequired, requireRole('admin'), friendlinkController.remove);

export default router;