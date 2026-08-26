# 我的个人博客

本仓库包含个人博客的前端和后端两个项目。

## 项目结构

```
.
├── my-blog-front/   # 博客前端（Vue 3 + Vite）
└── my-blog-back/    # 博客后端（Node.js + Express + Prisma）
```

## 技术栈

### 前端（my-blog-front）
- Vue 3
- Vite
- Pinia
- Vue Router

### 后端（my-blog-back）
- Node.js（ESM）
- Express
- Prisma（ORM）
- JWT 认证

## 本地开发

### 后端
```bash
cd my-blog-back
cp .env.example .env
# 修改 .env 中的数据库配置
pnpm install
pnpm dev
```

### 前端
```bash
cd my-blog-front
pnpm install
pnpm dev
```

## 部署

详见 [my-blog-back/DEPLOY.md](my-blog-back/DEPLOY.md)