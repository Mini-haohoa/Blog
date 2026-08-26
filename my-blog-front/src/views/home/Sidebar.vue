<template>
  <aside class="sidebar" aria-label="侧栏">
    <!-- 分类 -->
    <section v-if="categories.length" class="card widget">
      <h3 class="widget-title">
        <Icon name="folder" :size="16" />
        分类
      </h3>
      <div class="tag-cloud">
        <router-link
          v-for="c in categories"
          :key="c.id"
          :to="`/c/${c.slug}`"
          class="tag"
        >
          {{ c.name }}
          <span class="tag-count">({{ c.articleCount }})</span>
        </router-link>
      </div>
    </section>

    <!-- 标签 -->
    <section v-if="tags.length" class="card widget">
      <h3 class="widget-title">
        <Icon name="tag" :size="16" />
        标签
      </h3>
      <div class="tag-cloud">
        <router-link
          v-for="t in tags"
          :key="t.id"
          :to="`/t/${t.slug}`"
          class="tag"
        >
          {{ t.name }}
          <span class="tag-count">({{ t.articleCount }})</span>
        </router-link>
      </div>
    </section>
  </aside>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { categoryApi, tagApi } from '@/api';
import Icon from '@/components/Icon.vue';

const categories = ref([]);
const tags = ref([]);

onMounted(async () => {
  try {
    const [c, t] = await Promise.all([categoryApi.list(), tagApi.list()]);
    categories.value = c;
    tags.value = t;
  } catch (e) { /* ignore */ }
});
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.widget {
  padding: 20px;
}

.widget-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--color-text-strong);
  margin-bottom: 14px;
  font-weight: 600;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--color-border);
}

.widget-title :deep(svg) {
  color: var(--color-text-mute);
}

.stat-list {
  list-style: none;
}

.stat-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 0;
  font-size: 13px;
  color: var(--color-text-mute);
  border-bottom: 1px dashed var(--color-border);
}

.stat-list li:last-child { border-bottom: none; }

.stat-list b {
  color: var(--color-text-strong);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-count {
  color: var(--color-text-fade);
  font-size: 11px;
  margin-left: 2px;
}

.cta-widget .cta-text {
  font-size: 13px;
  color: var(--color-text-soft);
  line-height: 1.6;
  margin-bottom: 12px;
}

.cta-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  justify-content: center;
}
</style>