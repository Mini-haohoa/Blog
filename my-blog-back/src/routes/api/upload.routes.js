/**
 * 上传路由
 */
import { Router } from 'express';
import * as uploadController from '../../controllers/upload.controller.js';
import { authRequired } from '../../middlewares/auth.js';
import { uploadImage } from '../../middlewares/upload.js';

const router = Router();

router.post('/image', authRequired, uploadImage('content', 1600), uploadController.uploadImage);
router.post('/avatar', authRequired, uploadImage('avatar', 400), uploadController.uploadAvatar);
router.post('/cover', authRequired, uploadImage('cover', 800), uploadController.uploadCover);
router.delete('/:filename', authRequired, uploadController.remove);

export default router;