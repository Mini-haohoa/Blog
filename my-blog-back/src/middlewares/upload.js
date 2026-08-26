/**
 * 文件上传中间件
 * - 图片上传（multer + sharp 压缩）
 */
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import sharp from 'sharp';
import config from '../config/index.js';

// 确保目录存在
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 根据 fieldname 决定子目录
    let sub = 'content';
    if (file.fieldname === 'avatar') sub = 'avatar';
    else if (file.fieldname === 'cover') sub = 'cover';
    else if (file.fieldname === 'image') sub = 'content';

    const dest = path.resolve(config.upload.dir, sub);
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const name = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, name);
  },
});

const fileFilter = (req, file, cb) => {
  const ok = /^image\/(jpeg|png|webp|gif|jpg)$/i.test(file.mimetype);
  if (!ok) return cb(new Error('仅支持 JPG/PNG/WebP/GIF 格式'));
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxSize },
});

/**
 * 压缩图片到 WebP（最大宽度 1600，封面 800，头像 400）
 */
export const compressImage = async (file, opts = {}) => {
  const { maxWidth = 1600, quality = 82 } = opts;
  const dir = path.dirname(file.path);
  const baseName = path.basename(file.path, path.extname(file.path));
  const outPath = path.join(dir, `${baseName}.webp`);

  await sharp(file.path)
    .rotate() // 自动按 EXIF 旋转
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality })
    .toFile(outPath);

  // 删除原图
  fs.unlinkSync(file.path);
  return outPath;
};

/**
 * 上传单个图片，返回 URL
 */
export const uploadImage = (subdir = 'content', maxWidth = 1600) => {
  const single = upload.single('image');
  return async (req, res, next) => {
    single(req, res, async (err) => {
      if (err) return next(err);
      if (!req.file) return next();
      try {
        const savedPath = await compressImage(req.file, { maxWidth });
        req.file.url = `/uploads/${subdir}/${path.basename(savedPath)}`;
        next();
      } catch (e) {
        next(e);
      }
    });
  };
};

/**
 * 静态文件服务中间件
 */
export const serveUploads = (req, res, next) => {
  // /uploads/* 由 nginx 或 app.use(express.static) 处理
  next();
};

export { upload };