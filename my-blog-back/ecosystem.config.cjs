/**
 * PM2 进程管理配置
 *
 * 使用方式（服务器上）:
 *   pnpm add -g pm2                    # 首次部署安装 pm2（宝塔 Node 版本管理器自带可跳过）
 *   pm2 start ecosystem.config.cjs     # 启动
 *   pm2 save                           # 保存进程列表（开机自启）
 *   pm2 startup                        # 生成开机启动命令（按提示复制执行一次）
 *   pm2 reload blog-api                # 代码更新后热重载
 *   pm2 logs blog-api                  # 看实时日志
 */
module.exports = {
  apps: [
    {
      name: 'blog-api',
      script: 'src/app.js',
      // ESM 项目必须显式指定 node,不要使用 npm/yarn,会丢环境变量
      interpreter: 'node',
      interpreter_args: '',
      // 监听代码变化（生产环境用 reload,不要用 --watch）
      watch: false,
      // 崩溃自动重启
      autorestart: true,
      // 内存超过 512M 自动重启,防止内存泄漏
      max_memory_restart: '512M',
      // 日志
      log_file: './logs/pm2-out.log',
      error_file: './logs/pm2-err.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // 实例数:用 0 让 PM2 用 CPU 核数(中小博客 1 个也够)
      instances: 1,
      // 负载均衡模式(cluster 模式需 instances > 1)
      exec_mode: 'fork',
      // 环境变量（生产环境会在 .env 里读到,这只是默认值）
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
      // 优雅重启:收到 SIGINT 后等 5 秒再 kill
      kill_timeout: 5000,
      wait_ready: false,
    },
  ],
};
