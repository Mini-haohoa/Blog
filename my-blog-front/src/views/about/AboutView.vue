<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card about-card">
      <div class="avatar-wrap">
        <img v-if="avatar" :src="avatar" alt="博主头像" class="avatar" />
        <div v-else class="avatar-fallback" aria-hidden="true">M</div>
      </div>
      <h2 class="name">{{ siteStore.siteName }}</h2>
      <p class="slogan">热爱技术、持续学习、记录成长</p>

      <div class="block">
        <h3>
          <Icon name="user" :size="14" />
          个人介绍
        </h3>
        <p>软件技术全栈开发方向在校生,喜欢编程、热爱分享、习惯通过博客记录学习笔记与踩坑经验。</p>
      </div>

      <div class="block">
        <h3>
          <Icon name="settings" :size="14" />
          技术栈
        </h3>
        <p>
          <strong>前端:</strong>Vue 3 / TypeScript / Vite / Pinia / 响应式设计<br />
          <strong>后端:</strong>Node.js / Express / Prisma ORM<br />
          <strong>数据库:</strong>SQLite(开发)/ SQL Server(生产)<br />
          <strong>部署:</strong>Nginx / PM2 / Linux 云服务器
        </p>
      </div>

      <div class="block">
        <h3>
          <Icon name="sparkles" :size="14" />
          博客初衷
        </h3>
        <p>搭建个人博客用于沉淀学习内容、记录技术心得、分享经验,长期更新,慢慢打磨成属于自己的线上知识库。</p>
      </div>

      <div class="block">
        <h3>
          <Icon name="link" :size="14" />
          联系方式
        </h3>
        <p class="socials">
          <a v-if="contact.github" :href="contact.github" target="_blank" rel="noopener" class="social-link">
            <Icon name="github" :size="14" /> GitHub
          </a>
          <a v-if="contact.email" :href="`mailto:${contact.email}`" class="social-link">
            <Icon name="mail" :size="14" /> {{ contact.email }}
          </a>
          <span v-if="contact.wechat" class="social-text">
            <Icon name="message" :size="14" /> 微信: {{ contact.wechat }}
          </span>
          <span v-if="contact.qq" class="social-text">
            <Icon name="users" :size="14" /> QQ: {{ contact.qq }}
          </span>
        </p>
      </div>


    </div>
    <AppFooter />
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import Icon from '@/components/Icon.vue';
import { adminApi } from '@/api';
import { useSiteStore } from '@/stores/site';

const siteStore = useSiteStore();
const avatar = ref('');
const contact = ref({
  github: '',
  email: '',
  wechat: '',
  qq: '',
});

onMounted(async () => {
  try {
    const cfg = await adminApi.getConfig();
    if (cfg) {
      avatar.value = cfg.avatar || '';
      contact.value = {
        github: cfg.github || '',
        email: cfg.email || '',
        wechat: cfg.wechat || '',
        qq: cfg.qq || '',
      };
    }
  } catch (e) { /* 后台配置需登录,忽略 */ }
});
</script>

<style scoped>
.page {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.page:focus { outline: none; }

.about-card {
  padding: 48px 36px;
  text-align: center;
}

.avatar-wrap {
  margin-bottom: 16px;
}

.avatar,
.avatar-fallback {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  object-fit: cover;
  border: 3px solid var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.avatar-fallback {
  background: linear-gradient(145deg, var(--color-card-hover), var(--color-primary));
  color: #fff;
  font-size: 36px;
  font-weight: 700;
}

[data-theme='dark'] .avatar-fallback {
  color: #0a0a0b;
}

.name {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-strong);
  margin-bottom: 6px;
  letter-spacing: -0.3px;
}

.slogan {
  color: var(--color-text-mute);
  margin-bottom: 32px;
  font-size: 14px;
}

.block {
  margin: 18px 0;
  padding: 22px 24px;
  background: var(--color-card);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  text-align: left;
}

.block h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  margin-bottom: 12px;
  color: var(--color-text-strong);
  font-weight: 600;
}

.block h3 :deep(svg) {
  color: var(--color-text-mute);
}

.block p {
  color: var(--color-text-soft);
  line-height: 1.8;
  font-size: 14px;
}

.block p strong {
  color: var(--color-text-strong);
  font-weight: 500;
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 14px;
}

.social-link,
.social-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-soft);
}

.social-link {
  color: var(--color-text-strong);
}

.social-link:hover {
  color: var(--color-accent);
}

.social-text {
  color: var(--color-text-mute);
}

@media (max-width: 640px) {
  .about-card { padding: 32px 20px; }
  .block { padding: 18px; }
}
</style>