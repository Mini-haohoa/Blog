<template>
  <AppHeader />
  <main id="main-content" class="page" tabindex="-1">
    <div class="card">
      <h1 class="page-title">
        <Icon name="archive" :size="20" />
        文章归档
      </h1>
      <div v-if="!loading && groups.length === 0" class="empty">
        <Icon name="archive" :size="32" />
        <p class="empty-title">还没有文章归档</p>
        <p class="empty-sub">等博主发布文章后,这里会按月份自动归类</p>
      </div>
      <div v-for="g in groups" :key="g.label" class="archive-group">
        <h2 class="year-month">
          <Icon name="clock" :size="14" />
          {{ g.label }}
          <span class="count">({{ g.list.length }})</span>
        </h2>
        <ul>
          <li v-for="a in g.list" :key="a.id">
            <router-link :to="`/p/${a.slug || a.id}`" class="article-link">
              {{ a.title }}
            </router-link>
            <span class="date">{{ formatDate(a.publishedAt) }}</span>
          </li>
        </ul>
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
import { articleApi } from '@/api';

const groups = ref([]);
const loading = ref(false);

const load = async () => {
  loading.value = true;
  try {
    const data = await articleApi.list({ page: 1, pageSize: 200 });
    const map = new Map();
    for (const a of data.list) {
      const d = new Date(a.publishedAt || a.createdAt);
      const key = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(a);
    }
    groups.value = Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([label, list]) => ({ label, list }));
  } finally {
    loading.value = false;
  }
};

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

onMounted(load);
</script>

<style scoped>
.page {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 4vw 40px;
}

.page:focus { outline: none; }

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text-strong);
  margin-bottom: 28px;
  font-size: 22px;
  font-weight: 700;
}

.page-title :deep(svg) {
  color: var(--color-text-mute);
}

.archive-group {
  margin-bottom: 28px;
}

.year-month {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--color-text-strong);
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
  font-weight: 600;
}

.year-month :deep(svg) {
  color: var(--color-text-mute);
}

.count {
  font-size: 13px;
  color: var(--color-text-fade);
  font-weight: 400;
  margin-left: auto;
}

ul { list-style: none; }

li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed var(--color-border);
  gap: 12px;
}

li:last-child {
  border-bottom: none;
}

.article-link {
  color: var(--color-text);
  flex: 1;
  transition: color 0.18s ease;
}

.article-link:hover {
  color: var(--color-accent);
}

.date {
  color: var(--color-text-fade);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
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
}
</style>