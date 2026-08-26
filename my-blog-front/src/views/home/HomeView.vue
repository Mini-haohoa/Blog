<template>
  <AppHeader />
  <main id="main-content" class="home" tabindex="-1">
    <!-- Hero -->
    <section class="hero card">
      <h1 class="hero-title">
        欢迎来到 {{ siteName }}
        <span class="hero-wave" aria-hidden="true">
          <Icon name="sparkles" :size="28" />
        </span>
      </h1>
      <p class="hero-subtitle">热爱技术、持续学习、记录成长 — 一个全栈开发者的个人空间</p>
      <div class="hero-actions">
        <router-link to="/archive" class="btn btn-ghost btn-sm">
          <Icon name="archive" :size="14" /> 浏览归档
        </router-link>
        <router-link to="/about" class="btn btn-ghost btn-sm">
          <Icon name="user" :size="14" /> 认识作者
        </router-link>
      </div>
    </section>

    <div class="layout">
      <!-- 主文章列表 -->
      <div class="main-col">
        <div class="card list-card">
          <div class="list-header">
            <h2 class="list-title">
              <Icon name="article" :size="16" />
              {{ sort === 'hot' ? '热门文章' : '最新文章' }}
            </h2>
            <div class="filters" role="tablist" aria-label="文章排序">
              <button
                role="tab"
                :aria-selected="sort === 'latest'"
                :class="['filter-btn', { active: sort === 'latest' }]"
                @click="setSort('latest')"
              >
                最新
              </button>
              <button
                role="tab"
                :aria-selected="sort === 'hot'"
                :class="['filter-btn', { active: sort === 'hot' }]"
                @click="setSort('hot')"
              >
                热门
              </button>
            </div>
          </div>

          <!-- 骨架屏 -->
          <template v-if="loading && articles.length === 0">
            <div v-for="i in 4" :key="i" class="skeleton-card">
              <div class="skeleton" style="width: 200px; height: 130px; flex-shrink: 0;"></div>
              <div style="flex: 1;">
                <div class="skeleton" style="height: 20px; width: 70%; margin-bottom: 10px;"></div>
                <div class="skeleton" style="height: 12px; width: 40%; margin-bottom: 14px;"></div>
                <div class="skeleton" style="height: 12px; width: 100%; margin-bottom: 6px;"></div>
                <div class="skeleton" style="height: 12px; width: 80%;"></div>
              </div>
            </div>
          </template>

          <!-- 文章列表 -->
          <template v-else>
            <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
          </template>

          <!-- 空状态 -->
          <div v-if="!loading && articles.length === 0" class="empty">
            <Icon name="article" :size="32" />
            <p class="empty-title">还没有文章</p>
            <p class="empty-sub">博主正在努力创作中,先逛逛其他页面吧</p>
            <div class="empty-actions">
              <router-link to="/archive" class="btn btn-sm btn-ghost">查看归档</router-link>
              <router-link to="/friends" class="btn btn-sm btn-ghost">看看友链</router-link>
            </div>
          </div>

          <!-- 分页 -->
          <Pagination
            v-if="total > pageSize"
            :page="page"
            :total="total"
            :page-size="pageSize"
            @change="changePage"
          />
        </div>
      </div>

      <!-- 侧栏 -->
      <aside class="side-col">
        <Sidebar />
      </aside>
    </div>
    <AppFooter />
  </main>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import ArticleCard from '@/components/ArticleCard.vue';
import Icon from '@/components/Icon.vue';
import Sidebar from './Sidebar.vue';
import Pagination from '@/components/Pagination.vue';
import { articleApi } from '@/api';
import { useSiteStore } from '@/stores/site';

const route = useRoute();
const siteStore = useSiteStore();
const siteName = computed(() => siteStore.siteName);

const articles = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 10;
const sort = ref('latest');
const loading = ref(false);

const load = async () => {
  loading.value = true;
  try {
    const data = await articleApi.list({ page: page.value, pageSize, sort: sort.value });
    articles.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
};

const setSort = (s) => {
  if (sort.value === s) return;
  sort.value = s;
  page.value = 1;
  load();
};

const changePage = (p) => {
  page.value = p;
  load();
  // 滚动到列表顶部
  document.querySelector('.list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// 初次加载 & 每次进入首页都重新拉取
watch(() => route.fullPath, load);
onMounted(load);
</script>

<style scoped>
.home {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.home:focus { outline: none; }

/* —— Hero —— */
.hero {
  text-align: center;
  padding: 60px 24px 40px;
  margin-bottom: 28px;
  background: linear-gradient(
    135deg,
    var(--color-card) 0%,
    var(--color-card-hover) 100%
  );
}

.hero-title {
  font-size: 32px;
  color: var(--color-text-strong);
  margin-bottom: 12px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.hero-wave {
  display: inline-flex;
  vertical-align: middle;
  margin-left: 6px;
  color: var(--color-accent);
  animation: wave 1.8s ease-in-out infinite;
  transform-origin: 70% 70%;
}

@keyframes wave {
  0%, 60%, 100% { transform: rotate(0); }
  15% { transform: rotate(14deg); }
  30% { transform: rotate(-8deg); }
  45% { transform: rotate(10deg); }
}

.hero-subtitle {
  color: var(--color-text-soft);
  font-size: 15px;
  letter-spacing: 0.3px;
  max-width: 480px;
  margin: 0 auto 22px;
}

.hero-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.hero-actions .btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* —— Layout —— */
.layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 24px;
  align-items: start;
}

.list-card {
  padding: 24px 24px 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--color-border);
  flex-wrap: wrap;
  gap: 12px;
}

.list-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  color: var(--color-text-strong);
  font-weight: 600;
}

.list-title :deep(svg) {
  color: var(--color-text-mute);
}

.filters {
  display: inline-flex;
  background: var(--color-card-hover);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 3px;
  gap: 2px;
}

.filter-btn {
  padding: 6px 14px;
  font-size: 13px;
  background: transparent;
  border: none;
  border-radius: 7px;
  color: var(--color-text-mute);
  cursor: pointer;
  transition: all 0.18s ease;
  min-height: 32px;
}

.filter-btn:hover {
  color: var(--color-text-strong);
}

.filter-btn.active {
  background: var(--color-card);
  color: var(--color-text-strong);
  font-weight: 500;
  box-shadow: var(--shadow-card);
}

/* —— 骨架屏 —— */
.skeleton-card {
  display: flex;
  gap: 20px;
  padding: 22px 0;
  border-bottom: 1px solid var(--color-border);
}

.skeleton-card:last-child { border-bottom: none; }

@media (max-width: 640px) {
  .skeleton-card {
    flex-direction: column;
  }
  .skeleton-card > .skeleton:first-child {
    width: 100% !important;
    height: 180px !important;
  }
}

/* —— 空状态 —— */
.empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  color: var(--color-text-fade);
  margin-bottom: 14px;
  opacity: 0.5;
}

.empty-title {
  color: var(--color-text-strong);
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 6px;
}

.empty-sub {
  color: var(--color-text-mute);
  font-size: 13px;
  margin-bottom: 18px;
}

.empty-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

/* —— 响应式 —— */
@media (max-width: 1024px) {
  .layout { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .hero {
    padding: 40px 20px 30px;
  }
  .hero-title { font-size: 24px; }
  .hero-subtitle { font-size: 14px; }
}
</style>