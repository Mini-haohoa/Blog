/**
 * 全局配置
 * 集中读取环境变量，统一导出
 */
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  appName: process.env.APP_NAME || 'MyBlog',

  // 数据库
  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-please-change',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '2h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },

  // 上传
  upload: {
    maxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760', 10),
    dir: process.env.UPLOAD_DIR || 'uploads',
  },

  // 邮件
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM,
  },

  // 站点
  site: {
    name: process.env.SITE_NAME || '我的个人博客',
    desc: process.env.SITE_DESC || '',
    authorEmail: process.env.SITE_AUTHOR_EMAIL || '',
  },

  // 评论
  comment: {
    needAudit: process.env.COMMENT_AUDIT !== 'false',
  },
};

export default config;