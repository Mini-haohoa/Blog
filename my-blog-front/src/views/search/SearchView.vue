<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card">
      <h1 class="page-title">
        <Icon name="search" :size="20" />
        搜索文章
      </h1>
      <div class="search-bar" role="search">
        <div class="search-input-wrap">
          <Icon name="search" :size="16" class="search-icon" />
          <input
            v-model="keyword"
            class="search-input"
            placeholder="输入关键词搜索…"
            aria-label="搜索关键词"
            @keyup.enter="search"
          />
        </div>
        <button class="btn" @click="search" :disabled="loading || !keyword.trim()">
          {{ loading ? '搜索中…' : '搜索' }}
        </button>
      </div>

      <h2 v-if="keyword" class="result-title">
        搜索 "<b>{{ keyword }}</b>" 的结果 <span class="count">({{ total }})</span>
      </h2>

      <ArticleCard v-for="a in list" :key="a.id" :article="a" />

      <div v-if="!loading && searched && list.length === 0" class="empty">
        <Icon name="search" :size="32" />
        <p class="empty-title">没有相关文章</p>
        <p class="empty-sub">换个关键词试试,或者浏览归档看看</p>
        <router-link to="/archive" class="btn btn-ghost btn-sm">
          <Icon name="archive" :size="14" /> 浏览归档
        </router-link>
      </div>

      <Pagination
        v-if="total > pageSize"
        :page="page"
        :total="total"
        :page-size="pageSize"
        @change="changePage"
      />
    </div>
    <AppFooter />
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import AppFooter from '@/components/AppFooter.vue';
import ArticleCard from '@/components/ArticleCard.vue';
import Pagination from '@/components/Pagination.vue';
import Icon from '@/components/Icon.vue';
import { articleApi } from '@/api';

const route = useRoute();
const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 10;
const keyword = ref('');
const loading = ref(false);
const searched = ref(false);

const search = async () => {
  const q = keyword.value.trim();
  if (!q) return;
  loading.value = true;
  searched.value = true;
  try {
    const data = await articleApi.list({
      page: page.value,
      pageSize,
      keyword: q,
    });
    list.value = data.list;
    total.value = data.total;
    // 同步 URL（方便分享）
    const url = new URL(window.location.href);
    url.searchParams.set('q', q);
    window.history.replaceState({}, '', url);
  } finally {
    loading.value = false;
  }
};

const changePage = (p) => {
  page.value = p;
  search();
};

onMounted(() => {
  if (route.query.q) {
    keyword.value = String(route.query.q);
    search();
  }
});
</script>

<style scoped>
.page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.page:focus { outline: none; }

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-strong);
  margin-bottom: 24px;
  font-size: 22px;
  font-weight: 700;
}

.page-title :deep(svg) {
  color: var(--color-text-mute);
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.search-input-wrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  color: var(--color-text-fade);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 44px;
  padding: 0 16px 0 42px;
  background: var(--color-card);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: 14px;
  outline: none;
  transition: all 0.18s ease;
}

.search-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--ring-color);
}

.search-input::placeholder {
  color: var(--color-text-fade);
}

.result-title {
  color: var(--color-text-strong);
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
  font-size: 16px;
  font-weight: 500;
}

.result-title b {
  color: var(--color-accent);
  font-weight: 500;
}

.count {
  color: var(--color-text-fade);
  font-size: 14px;
  font-weight: 400;
  margin-left: 4px;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--color-text-fade);
}

.empty :deep(svg) {
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-title {
  color: var(--color-text-strong);
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 4px;
}

.empty-sub {
  font-size: 13px;
  color: var(--color-text-mute);
  margin-bottom: 18px;
}

@media (max-width: 640px) {
  .search-bar { flex-direction: column; }
}
</style>