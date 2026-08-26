# 🚀 后端部署文档

> 本文档记录如何将博客后端部署到 **百度云服务器 + 宝塔面板**。
>
> - 前端：`https://jidaohao.top`（已部署，不要动）
> - 后端：`https://api.jidaohao.top` ←→ 反代到 Node `127.0.0.1:4000`
> - 数据库：SQLite（文件存服务器）
> - 代码托管：Gitee 私有仓库

---

## 📋 部署流程总览

```
┌────────────┐     push      ┌──────────┐    pull    ┌──────────────┐
│  本地编码   │ ───────────> │  Gitee   │ ────────> │  百度云服务器  │
└────────────┘              └──────────┘            └──────────────┘
                                                          │
                                                    PM2 守护 Node
                                                          │
                                                    宝塔反代端口
                                                          │
                                                  https://api.jidaohao.top
```

**步骤一览：**
1. [本地] 初始化 Git → 推送到 Gitee
2. [服务器] 安装 Git、克隆代码
3. [服务器] 安装依赖、配置 `.env`、跑数据库迁移
4. [服务器] PM2 启动后端
5. [宝塔] 新建站点 → 反向代理 → 申请 SSL
6. [阿里云 DNS] 添加 `api.jidaohao.top` 解析

---

## 🥇 Step 1：本地初始化 Git 并推送到 Gitee

### 1.1 注册 Gitee 账号

去 https://gitee.com 注册一个（用 QQ 邮箱秒注册）。

### 1.2 在 Gitee 上创建仓库

- 右上角 `+` → `新建仓库`
- 仓库名称：`my-blog-back`（**私有**，**不要**选初始化 README）
- 创建

### 1.3 本地项目初始化（在项目根目录 `D:\Project\Blog\my-blog-back`）

把 `package-lock.json` 删除（项目用 pnpm，不需要它）：

> ⚠️ 这一步是清理旧的、避免混乱。删除它不会影响你本地运行。

```bash
# Windows PowerShell / Git Bash 都行
rm package-lock.json
```

提交代码：

```bash
git add .
git commit -m "chore: 准备部署 - 添加 PM2 配置、部署文档、生产环境模板"
```

### 1.4 添加 Gitee 远程仓库并推送

把下面 `你的用户名` 换成你的 Gitee 用户名：

```bash
git remote add gitee git@gitee.com:你的用户名/my-blog-back.git
git branch -M main                # 改主分支叫 main（Gitee 默认推荐）
git push -u gitee main
```

> 💡 如果提示输入用户名密码，先往下看 1.5 配置 SSH 公钥。

### 1.5 配置 Gitee SSH 公钥（只需一次）

**生成密钥**（Windows PowerShell）：
```powershell
ssh-keygen -t ed25519 -C "你的邮箱@example.com"
```
一路回车，不需要设密码。

**查看公钥**：
```powershell
cat ~/.ssh/id_ed25519.pub
```

把输出的内容（`ssh-ed25519 AAAA...` 开头的那一整行）复制。

**添加到 Gitee**：
- Gitee 右上角头像 → `设置` → `SSH公钥` → 标题随便填 → 把公钥粘贴到"公钥"框 → `确定`

**测试连接**：
```bash
ssh -T git@gitee.com
```
第一次会问 `Are you sure you want to continue connecting?` 输入 `yes`，然后看到 `Hi ...! You've successfully authenticated` 就 OK 了。

之后再 push 就不用输密码了。

---

## 🥈 Step 2：服务器端准备

> 以下所有命令默认你**已经通过宝塔面板 → 终端**连上了服务器（也可用 SSH 客户端，如 PuTTY / Xshell）。

### 2.1 安装 Git（如果还没装）

宝塔面板 → `软件商店` → 搜 `Git` → 一键安装。

或者命令行：
```bash
yum install -y git        # CentOS / 百度云默认
# 或
apt install -y git        # Ubuntu / Debian
```

验证：
```bash
git --version
```

### 2.2 配置 Git 全局身份

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱@example.com"
```

### 2.3 把 Gitee 公钥也加到服务器

跟 Step 1.5 一样，在服务器上生成密钥，把公钥加到 Gitee。

```bash
ssh-keygen -t ed25519 -C "server-key"
cat ~/.ssh/id_ed25519.pub
```

把输出粘贴到 Gitee → SSH公钥（可以叫 "blog-server"）。

测试：
```bash
ssh -T git@gitee.com
```

### 2.4 创建项目目录

在宝塔面板里：
1. `文件` → 进入 `/www/wwwroot/`
2. `新建文件夹` → 命名为 `api.jidaohao.top`（先不用真的建站点，一会宝塔会自己建）

或者命令行：
```bash
mkdir -p /www/wwwroot/api.jidaohao.top
cd /www/wwwroot/api.jidaohao.top
```

### 2.5 克隆代码

```bash
cd /www/wwwroot/api.jidaohao.top
git clone git@gitee.com:你的用户名/my-blog-back.git .
```

> 注意末尾有个 `.` 表示克隆到当前目录，不要再嵌套一层。

如果提示 `warning: You appear to have cloned an empty repository`，说明 Gitee 仓库是空的 → 检查你本地有没有推上去。

---

## 🥉 Step 3：安装依赖 + 配置生产环境

### 3.1 安装 pnpm（如果服务器上还没装）

```bash
npm install -g pnpm
pnpm -v   # 验证
```

### 3.2 安装项目依赖

```bash
cd /www/wwwroot/api.jidaohao.top
pnpm install --prod
```

> 第一次安装可能要 1-3 分钟，下载到 `node_modules`。

### 3.3 配置生产环境 `.env`

复制模板：
```bash
cp .env.production.example .env
```

用宝塔文件管理器编辑 `/www/wwwroot/api.jidaohao.top/.env`，**重点改这几项**：

```ini
NODE_ENV=production
DATABASE_URL="file:./prod.db"

# 关键：用 openssl 生成强随机密钥
JWT_SECRET=<在这里粘贴下方生成的密钥>

# 这两个一定是你的前端域名
CORS_ORIGIN=https://jidaohao.top
SITE_AUTHOR_EMAIL=2578288723@qq.com   # 改成你的

# 邮件配置改成你自己的
SMTP_USER=your-email@qq.com
SMTP_PASS=your-smtp-password
SMTP_FROM="我的博客 <your-email@qq.com>"
```

**生成 JWT 密钥**：
```bash
openssl rand -hex 64
```
会输出一行 128 字符的随机串，复制整个贴到 `JWT_SECRET=` 后面。

### 3.4 生成 Prisma Client + 跑迁移

```bash
cd /www/wwwroot/api.jidaohao.top
pnpm prisma:generate              # 生成 client
pnpm prisma:migrate               # 第一次:prisma migrate dev --name init (会自动建 prod.db)
# 或者生产命令:
pnpm prisma:deploy                # 之后每次更新 schema 用这条（不会要求 --name）
```

> 🟢 看到一堆 `Migration ... succeeded` 就是成功了。
> 此时会在 `prisma/` 下生成 `prod.db` 文件。

### 3.5 （可选）插入种子数据

如果你想要测试数据：
```bash
pnpm prisma:seed
```

---

## 🏅 Step 4：用 PM2 启动后端

### 4.1 安装 PM2

宝塔 → 软件商店 → `Node.js 版本管理器` → 找到你安装的 Node 24 → 点 `安装模块` → 输入 `pm2` → 安装。

或者命令行（不推荐混用）：
```bash
npm install -g pm2
```

### 4.2 启动

```bash
cd /www/wwwroot/api.jidaohao.top
pm2 start ecosystem.config.cjs
```

应该会看到：
```
[PM2] Spawning PM2 daemon with PM2 process file ecosystem.config.cjs
[PM2] Application blog-api started
```

### 4.3 检查状态

```bash
pm2 status        # 看到 blog-api 状态 online 就好
pm2 logs blog-api --lines 50   # 看日志确认没报错
```

### 4.4 测试本地端口

```bash
curl http://127.0.0.1:4000/api/health   # 如果你项目里没有这个接口，会 404，能连接就是好的
```

或者测试一个真实存在的接口（看 `src/routes/api/index.js` 找一条简单路径）：
```bash
curl http://127.0.0.1:4000/api/categories
```

### 4.5 开机自启

```bash
pm2 save
pm2 startup
```

`pm2 startup` 会输出一条带 `sudo env PATH=...` 的命令提示你执行，照着复制粘贴执行一次就好了。

---

## 🎖 Step 5：宝塔面板建站点 + 反向代理

### 5.1 新建站点

宝塔 → `网站` → `添加站点`：
- **域名**：`api.jidaohao.top`
- **根目录**：默认就行（`/www/wwwroot/api.jidaohao.top`）
- **FTP**：不创建
- **数据库**：不创建
- **PHP 版本**：`纯静态`

提交。

### 5.2 反向代理

进入刚建的站点 `api.jidaohao.top` → `设置` → `反向代理` → `添加反向代理`：

| 字段 | 填什么 |
|---|---|
| 代理名称 | `node-blog-api` |
| 目标 URL | `http://127.0.0.1:4000` |
| 发送域名 | `$host` |

提交。

### 5.3 申请 SSL（HTTPS）

站点设置 → `SSL` → `Let's Encrypt` → 选 `api.jidaohao.top` → `申请`。

申请成功后切到 `强制 HTTPS`。

### 5.4 放行 4000 端口（给反代前留个保险）

> 实际反代走内网，理论上不需要外网 4000。但以防你以后想直连调试，开启更方便。

宝塔 → `安全` → `添加端口规则` → 端口 `4000`，备注 `node-blog-api`，提交。

百度云控制台 → 实例 → `安全组` → 入站规则 → 同样放行 4000（如果你上一步开了就需要这一步）。

---

## 🌐 Step 6：阿里云 DNS 解析 `api.jidaohao.top`

去阿里云 `云解析 DNS` → `jidaohao.top` → `添加记录`：

| 字段 | 值 |
|---|---|
| 主机记录 | `api` |
| 记录类型 | `A` |
| 记录值 | 你的 **百度云服务器公网 IP** |
| TTL | 10 分钟 |

保存。1-10 分钟后：
```bash
ping api.jidaohao.top
```
应该解析到你的百度云 IP。

---

## ✅ Step 7：验收

### 7.1 直接访问测试

浏览器打开：
```
https://api.jidaohao.top/api/categories
```

应该看到 JSON 数据（类别列表），如果 502 就回头看反代或 PM2 日志。

### 7.2 让前端调

修改你前端项目的 API base URL 配置：
```ini
# 你的前端 .env.production 或环境变量
VITE_API_BASE_URL=https://api.jidaohao.top
```

让前端重新打包部署，浏览器应该能正常访问所有接口。

---

## 🔄 后续更新流程

### 改了代码想部署

```bash
# 本地
git add .
git commit -m "feat: xxx"
git push gitee main

# 服务器
ssh user@你的服务器
cd /www/wwwroot/api.jidaohao.top
git pull
pnpm install --prod        # 如果改了 package.json
pnpm prisma:deploy         # 如果改了 prisma/schema.prisma
pm2 reload blog-api
```

### 改了数据库 schema

```bash
# 本地:改 prisma/schema.prisma 后
pnpm prisma:migrate        # 会生成新的 migration 文件,提交到 git

# 推上去后,服务器再:
pnpm prisma:deploy
```

### 看日志

```bash
pm2 logs blog-api          # 实时日志
# 或
tail -f /www/wwwroot/api.jidaohao.top/logs/pm2-out.log
```

---

## 🆘 常见错误

### ❌ `502 Bad Gateway`
- PM2 进程没启动：`pm2 status`，死了就 `pm2 restart blog-api`
- 端口错了：反代是不是 127.0.0.1:4000
- `.env` 里 `PORT` 和 PM2 启动配置的端口不一致

### ❌ `CORS` 报错
- `.env` 里 `CORS_ORIGIN` 是不是 `https://jidaohao.top`（带 https）
- 不要带末尾 `/`

### ❌ Prisma 报错 `Can't reach database server`
- `DATABASE_URL` 路径对不对
- `prisma/prod.db` 文件有没有生成
- 权限：`ls -la prisma/`

### ❌ `pm2` 找不到
- 你装了两次 Node（比如宝塔自带 + 自己装的）→ PATH 冲突
- 解决：`which pm2`，确认只用一个

### ❌ 上传文件丢
- 宝塔的网站根目录权限问题：`chown -R www:www /www/wwwroot/api.jidaohao.top/uploads`
- 注意：每次部署如果 `git pull` 删了 uploads，要做软链接到独立目录

---

## 🛡 安全检查清单

部署完请确认：

- [ ] `.env` 文件已配置真实值（不要用示例密钥）
- [ ] `JWT_SECRET` 是新生成的强随机字符串
- [ ] 数据库文件 `prisma/prod.db` 不在 git 里（已在 .gitignore）
- [ ] `uploads/` 不在 git 里（已在 .gitignore）
- [ ] `NODE_ENV=production`（helmet 会更严格）
- [ ] SSL 已强制 HTTPS
- [ ] 4000 端口可选地不直接对外暴露（推荐反代）

---

部署完成 🎉 有问题随时问我！
