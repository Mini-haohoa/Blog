<template>
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="row main">
        <span>© {{ year }} {{ siteName }}</span>
        <span v-if="stats" class="dot">·</span>
        <span v-if="stats">已运行 {{ stats.runningDays || 1 }} 天</span>
        <span v-if="stats" class="dot">·</span>
        <span v-if="stats">{{ stats.articleCount }} 篇文章</span>
        <span v-if="stats?.commentCount" class="dot">·</span>
        <span v-if="stats?.commentCount">{{ stats.commentCount }} 条评论</span>
      </div>
      <div class="row stats" v-if="stats?.totalPv30d">
        最近 30 天访问量：<b>{{ formatCount(stats.totalPv30d) }}</b>
      </div>
      <div class="row socials">
        <a v-if="contact.github" :href="contact.github" target="_blank" rel="noopener" aria-label="GitHub">
          <Icon name="github" :size="14" /> GitHub
        </a>
        <a v-if="contact.email" :href="`mailto:${contact.email}`" aria-label="邮箱">
          <Icon name="mail" :size="14" /> 邮箱
        </a>
        <span v-if="contact.wechat" class="social-text">
          <Icon name="message" :size="14" /> {{ contact.wechat }}
        </span>
        <span v-if="contact.qq" class="social-text">
          QQ: {{ contact.qq }}
        </span>
        <router-link to="/friends">友情链接</router-link>
      </div>
      <div class="row copyright" v-if="stats?.icp">
        <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener">{{ stats.icp }}</a>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useSiteStore } from '@/stores/site';
import { useUserStore } from '@/stores/user';
import { statsApi } from '@/api';
import Icon from './Icon.vue';

const siteStore = useSiteStore();
const userStore = useUserStore();
const year = new Date().getFullYear();
const siteName = computed(() => siteStore.siteName);
const adminStats = ref(null);

const stats = computed(() => {
  if (userStore.isAdmin && adminStats.value) {
    return adminStats.value;
  }
  return siteStore.stats || null;
});

const contact = computed(() => ({
  github: '',
  email: '',
  wechat: '',
  qq: '',
}));

const formatCount = (n) => {
  if (!n) return '0';
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w`;
};

onMounted(async () => {
  if (!siteStore.loaded) siteStore.fetchConfig();
  if (userStore.isAdmin) {
    try {
      adminStats.value = await statsApi.site();
    } catch (e) { /* ignore */ }
  }
});
</script>

<style scoped>
.app-footer {
  margin-top: 60px;
  padding: 28px 4vw;
  border-top: 1px solid var(--color-border);
  background: var(--color-card);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 20px 20px 0 0;
  color: var(--color-text-fade);
  font-size: 13px;
  text-align: center;
}

.footer-inner {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.dot {
  color: var(--color-text-fade);
  opacity: 0.5;
}

.stats b {
  color: var(--color-text-strong);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.socials {
  margin-top: 6px;
  gap: 14px;
}

.socials a,
.socials .social-text,
.socials :deep(.router-link-active) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-mute);
}

.socials a:hover {
  color: var(--color-text-strong);
}

.copyright {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px dashed var(--color-border);
  font-size: 12px;
}

.copyright a {
  color: var(--color-text-fade);
}
</style>