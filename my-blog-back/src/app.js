/**
 * Express 应用入口 (ES Modules)
 */
import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';

import config from './config/index.js';
import apiRouter from './routes/api/index.js';
import publicRouter from './routes/public.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import { visitLog } from './middlewares/visitLog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ===== 全局中间件 =====
app.set('trust proxy', 1);

app.use(helmet({
  contentSecurityPolicy: false, // CSP 交给 Nginx 或由前端自行设置
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: config.cors.origin.split(',').map((s) => s.trim()),
  credentials: config.cors.credentials,
}));

app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ===== 访问统计（前后端都要走，但只对前台路由生效） =====
app.use(visitLog);

// ===== 静态资源：uploads =====
app.use('/uploads', express.static(path.resolve(config.upload.dir), {
  maxAge: '30d',
  etag: true,
}));

// ===== 公开路由（不带 /api 前缀）：RSS / sitemap / robots.txt =====
app.use('/', publicRouter);

// ===== API 路由 =====
app.use('/api/v1', apiRouter);

// 兼容不带 /v1 的旧请求
app.use('/api', apiRouter);

// ===== 错误处理 =====
app.use(notFoundHandler);
app.use(errorHandler);

// ===== 启动 =====
const start = async () => {
  try {
    // 确保上传目录存在
    ['avatar', 'cover', 'content'].forEach((sub) => {
      const dir = path.resolve(config.upload.dir, sub);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    app.listen(config.port, () => {
      console.log('\n========================================');
      console.log(`🚀 ${config.appName} 服务已启动`);
      console.log(`📍 地址:    http://localhost:${config.port}`);
      console.log(`🌍 环境:    ${config.env}`);
      console.log(`📦 数据库:  SQLite (${config.database.url})`);
      console.log(`📡 API 根:  /api/v1`);
      console.log(`🗺  站点地图: /sitemap.xml`);
      console.log('========================================\n');
    });
  } catch (err) {
    console.error('❌ 启动失败：', err);
    process.exit(1);
  }
};

start();

export default app;